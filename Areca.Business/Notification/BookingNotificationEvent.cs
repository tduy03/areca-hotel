namespace Areca.Business.Notification
{
	public class BookingNotificationEvent
	{
		public int NotificationId { get; set; }

		public int BookingId { get; set; }

		/// <summary>EMAIL | SMS</summary>
		public string Type { get; set; } = "EMAIL";

		public string Recipient { get; set; } = string.Empty;

		public string? Subject { get; set; }

		public string Content { get; set; } = string.Empty;

		public string Provider { get; set; } = string.Empty;
	}
}