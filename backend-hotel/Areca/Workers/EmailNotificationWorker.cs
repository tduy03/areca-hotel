using Microsoft.Extensions.Options;
using Areca.Business.Notification;
using Areca.DataAccess.Configurations;

namespace Areca.Workers
{
	public class EmailNotificationWorker : BookingNotificationWorkerBase
	{
		private readonly IEmailSender _emailSender;

		protected override string Queue => BookingQueueNames.EmailQueue;

		protected override string RoutingKey => BookingQueueNames.EmailRoutingKey;

		protected override string NotificationType => "EMAIL";

		public EmailNotificationWorker(
			IServiceScopeFactory scopeFactory,
			IOptions<RabbitMQSettings> settings,
			IEmailSender emailSender,
			ILogger<EmailNotificationWorker> logger)
			: base(scopeFactory, settings, logger)
		{
			_emailSender = emailSender;
		}

		protected override async Task<(bool Success, string? MessageId, string? Error)> SendAsync(
			BookingNotificationEvent notificationEvent,
			CancellationToken ct)
		{
			var result = await _emailSender.SendAsync(
				notificationEvent.Recipient,
				notificationEvent.Subject ?? string.Empty,
				notificationEvent.Content);

			return (result.Success, result.ProviderMessageId, result.ErrorMessage);
		}
	}
}