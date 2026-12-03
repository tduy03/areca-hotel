using Microsoft.Extensions.Options;
using Areca.Business.Notification;
using Areca.DataAccess.Configurations;

namespace Areca.Workers
{
	public class SmsNotificationWorker : BookingNotificationWorkerBase
	{
		private readonly ISmsSender _smsSender;

		protected override string Queue => BookingQueueNames.SmsQueue;

		protected override string RoutingKey => BookingQueueNames.SmsRoutingKey;

		protected override string NotificationType => "SMS";

		public SmsNotificationWorker(
			IServiceScopeFactory scopeFactory,
			IOptions<RabbitMQSettings> settings,
			ISmsSender smsSender,
			ILogger<SmsNotificationWorker> logger)
			: base(scopeFactory, settings, logger)
		{
			_smsSender = smsSender;
		}

		protected override async Task<(bool Success, string? MessageId, string? Error)> SendAsync(
			BookingNotificationEvent notificationEvent,
			CancellationToken ct)
		{
			var result = await _smsSender.SendAsync(
				notificationEvent.Recipient,
				notificationEvent.Content);

			return (result.Success, result.ProviderMessageId, result.ErrorMessage);
		}
	}
}