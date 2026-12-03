using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using System.Text;
using System.Text.Json;
using Areca.Business.Notification;
using Areca.DataAccess;
using Areca.DataAccess.Configurations;

namespace Areca.Workers
{
	public abstract class BookingNotificationWorkerBase : BackgroundService
	{
		protected abstract string Queue { get; }

		protected abstract string RoutingKey { get; }

		protected abstract string NotificationType { get; }

		private readonly IServiceScopeFactory _scopeFactory;
		private readonly RabbitMQSettings _settings;
		protected readonly ILogger Logger;

		protected BookingNotificationWorkerBase(
			IServiceScopeFactory scopeFactory,
			IOptions<RabbitMQSettings> settings,
			ILogger logger)
		{
			_scopeFactory = scopeFactory;
			_settings = settings.Value;
			Logger = logger;
		}

		protected override async Task ExecuteAsync(CancellationToken stoppingToken)
		{
			while (!stoppingToken.IsCancellationRequested)
			{
				try
				{
					await SubscribeAsync(stoppingToken);
				}
				catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
				{
					break;
				}
				catch (Exception ex)
				{
					Logger.LogWarning(ex,
						"Worker {Type} kết nối RabbitMQ thất bại, thử lại sau 5 giây",
						NotificationType);
					await Task.Delay(5000, stoppingToken);
				}
			}
		}

		private async Task SubscribeAsync(CancellationToken stoppingToken)
		{
			var factory = new ConnectionFactory
			{
				HostName = _settings.HostName,
				Port = _settings.Port,
				UserName = _settings.UserName,
				Password = _settings.Password,
				VirtualHost = _settings.VirtualHost,
				ClientProvidedName = $"areca-hotel-worker-{NotificationType.ToLowerInvariant()}"
			};

			using var connection = await factory.CreateConnectionAsync(stoppingToken);
			using var channel = await connection.CreateChannelAsync();

			await channel.ExchangeDeclareAsync(
				BookingQueueNames.Exchange,
				ExchangeType.Direct,
				durable: true,
				autoDelete: false,
				arguments: null,
				noWait: false,
				stoppingToken);
			await channel.QueueDeclareAsync(
				Queue,
				durable: true,
				exclusive: false,
				autoDelete: false,
				arguments: null,
				noWait: false,
				stoppingToken);
			await channel.QueueBindAsync(
				Queue,
				BookingQueueNames.Exchange,
				RoutingKey,
				arguments: null,
				noWait: false,
				stoppingToken);
			await channel.BasicQosAsync(0, 1, false, stoppingToken);

			var consumer = new AsyncEventingBasicConsumer(channel);
			consumer.ReceivedAsync += async (_, ea) =>
			{
				await ProcessAsync(ea, channel, stoppingToken);
			};
			await channel.BasicConsumeAsync(Queue, autoAck: false, consumer, stoppingToken);

			Logger.LogInformation(
				"Worker {Type} đang lắng nghe queue {Queue}",
				NotificationType,
				Queue);

			var tcs = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
			using var cancelRegistration = stoppingToken.Register(() => tcs.TrySetCanceled());
			connection.ConnectionShutdownAsync += (_, _) =>
			{
				tcs.TrySetResult();
				return Task.CompletedTask;
			};
			await tcs.Task;
		}

		private async Task ProcessAsync(BasicDeliverEventArgs ea, IChannel channel, CancellationToken ct)
		{
			try
			{
				var json = Encoding.UTF8.GetString(ea.Body.ToArray());
				var notificationEvent = JsonSerializer.Deserialize<BookingNotificationEvent>(json);

				if (notificationEvent == null || notificationEvent.NotificationId <= 0)
				{
					await channel.BasicAckAsync(ea.DeliveryTag, false, ct);
					return;
				}

				await DeliverAsync(notificationEvent, ct);
				await channel.BasicAckAsync(ea.DeliveryTag, false, ct);
			}
			catch (Exception ex)
			{
				Logger.LogError(ex,
					"Worker {Type} xử lý tin nhắn thất bại",
					NotificationType);
				await channel.BasicNackAsync(ea.DeliveryTag, false, requeue: false, ct);
			}
		}

		protected virtual async Task DeliverAsync(BookingNotificationEvent notificationEvent, CancellationToken ct)
		{
			using var scope = _scopeFactory.CreateScope();
			var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

			var notification = await db.BookingNotifications
				.FirstOrDefaultAsync(x => x.Id == notificationEvent.NotificationId, ct);

			if (notification == null)
				return;

			if (notification.Status == "SENT")
				return;

			notification.Status = "PENDING";

			var result = await SendAsync(notificationEvent, ct);

			if (result.Success)
			{
				notification.Status = "SENT";
				notification.ProviderMessageId = result.MessageId;
				notification.SentAt = DateTime.UtcNow;
				notification.ErrorMessage = null;
			}
			else
			{
				notification.Status = "FAILED";
				notification.ErrorMessage = result.Error;
			}

			notification.UpdatedAt = DateTime.UtcNow;
			await db.SaveChangesAsync(ct);
		}

		protected abstract Task<(bool Success, string? MessageId, string? Error)> SendAsync(
			BookingNotificationEvent notificationEvent,
			CancellationToken ct);
	}
}