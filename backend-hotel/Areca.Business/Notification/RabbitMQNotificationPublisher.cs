using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using RabbitMQ.Client;
using System.Text;
using Areca.DataAccess.Configurations;

namespace Areca.Business.Notification
{
	public class RabbitMQNotificationPublisher : INotificationPublisher
	{
		private readonly RabbitMQSettings _settings;
		private readonly ILogger<RabbitMQNotificationPublisher> _logger;

		public RabbitMQNotificationPublisher(
			IOptions<RabbitMQSettings> settings,
			ILogger<RabbitMQNotificationPublisher> logger)
		{
			_settings = settings.Value;
			_logger = logger;
		}

		public async Task PublishAsync(BookingNotificationEvent notificationEvent)
		{
			if (!_settings.Enabled)
			{
				_logger.LogDebug("RabbitMQ disabled - skip publishing notification {NotificationId}", notificationEvent.NotificationId);
				return;
			}

			try
			{
				var factory = new ConnectionFactory
				{
					HostName = _settings.HostName,
					Port = _settings.Port,
					UserName = _settings.UserName,
					Password = _settings.Password,
					VirtualHost = _settings.VirtualHost,
					ClientProvidedName = "areca-hotel-publisher"
				};

				await using var connection = await factory.CreateConnectionAsync();
				await using var channel = await connection.CreateChannelAsync();

				await channel.ExchangeDeclareAsync(
					BookingQueueNames.Exchange,
					ExchangeType.Direct,
					durable: true,
					autoDelete: false,
					arguments: null,
					noWait: false,
					CancellationToken.None);

				var body = Encoding.UTF8.GetBytes(
					System.Text.Json.JsonSerializer.Serialize(notificationEvent));

				var properties = new BasicProperties
				{
					Persistent = true,
					ContentType = "application/json"
				};

				var routingKey = notificationEvent.Type == "SMS"
					? BookingQueueNames.SmsRoutingKey
					: BookingQueueNames.EmailRoutingKey;

				await channel.BasicPublishAsync(
					exchange: BookingQueueNames.Exchange,
					routingKey: routingKey,
					mandatory: false,
					basicProperties: properties,
					body: body);

				_logger.LogInformation(
					"Published {Type} notification {NotificationId} to queue {RoutingKey}",
					notificationEvent.Type,
					notificationEvent.NotificationId,
					routingKey);
			}
			catch (Exception ex)
			{
				_logger.LogWarning(ex,
					"Failed to publish notification {NotificationId}. Record stays PENDING for manual resend.",
					notificationEvent.NotificationId);
			}
		}
	}
}