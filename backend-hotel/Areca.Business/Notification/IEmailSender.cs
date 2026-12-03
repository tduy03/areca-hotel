using System.Net.Mail;

namespace Areca.Business.Notification
{
	public class EmailSendResult
	{
		public bool Success { get; set; }

		public string? ProviderMessageId { get; set; }

		public string? ErrorMessage { get; set; }
	}

	public interface IEmailSender
	{
		Task<EmailSendResult> SendAsync(string recipient, string subject, string htmlBody);
	}
}