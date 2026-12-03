namespace Areca.Entities.DTO.Response
{
	public class BookingNotificationResponse
	{
		public int Id { get; set; }

		public int BookingId { get; set; }

		public string BookingCode { get; set; } = string.Empty;

		public string CustomerName { get; set; } = string.Empty;

		public string Type { get; set; } = string.Empty;

		public string Recipient { get; set; } = string.Empty;

		public string? Subject { get; set; }

		public string Content { get; set; } = string.Empty;

		public string Status { get; set; } = string.Empty;

		public string Provider { get; set; } = string.Empty;

		public string? ProviderMessageId { get; set; }

		public DateTime? SentAt { get; set; }

		public string? ErrorMessage { get; set; }

		public DateTime CreatedAt { get; set; }

		public DateTime? UpdatedAt { get; set; }
	}
}