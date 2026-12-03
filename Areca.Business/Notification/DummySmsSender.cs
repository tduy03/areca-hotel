using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Areca.DataAccess.Configurations;

namespace Areca.Business.Notification
{
	/// <summary>
	/// Sender SMS mặc định: chỉ ghi log nội dung tin nhắn (dùng để chạy demo mà không cần
	/// nhà cung cấp thật). Mở rộng bằng implementation khác (Twilio, Viettel, ...) và
	/// đăng ký qua Sms:Provider.
	/// </summary>
	public class DummySmsSender : ISmsSender
	{
		private readonly SmsSettings _settings;
		private readonly ILogger<DummySmsSender> _logger;

		public DummySmsSender(
			IOptions<SmsSettings> settings,
			ILogger<DummySmsSender> logger)
		{
			_settings = settings.Value;
			_logger = logger;
		}

		public Task<SmsSendResult> SendAsync(string phoneNumber, string content)
		{
			if (!_settings.Enabled)
			{
				return Task.FromResult(new SmsSendResult
				{
					Success = false,
					ErrorMessage = "SMS chưa được bật (Sms:Enabled=false)."
				});
			}

			var messageId = Guid.NewGuid().ToString("N");

			_logger.LogInformation(
				"[Dummy SMS] To: {Phone} | Content: {Content} | MessageId: {MessageId}",
				phoneNumber,
				content,
				messageId);

			return Task.FromResult(new SmsSendResult
			{
				Success = true,
				ProviderMessageId = messageId
			});
		}
	}
}