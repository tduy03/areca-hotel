namespace Areca.Business.Notification
{
	public class SmsSendResult
	{
		public bool Success { get; set; }

		public string? ProviderMessageId { get; set; }

		public string? ErrorMessage { get; set; }
	}

	public interface ISmsSender
	{
		Task<SmsSendResult> SendAsync(string phoneNumber, string content);
	}
}