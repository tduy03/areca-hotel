namespace Areca.Entities.Entities
{
	public class BookingNotification
	{
		public int Id { get; set; }

		public int BookingId { get; set; }

		public Booking Booking { get; set; } = null!;

		public string Type { get; set; } = "EMAIL";

		public string Recipient { get; set; } = string.Empty;

		public string? Subject { get; set; }

		public string Content { get; set; } = string.Empty;

		public string Status { get; set; } = "PENDING";

		public string Provider { get; set; } = string.Empty;

		public string? ProviderMessageId { get; set; }

		public DateTime? SentAt { get; set; }

		public string? ErrorMessage { get; set; }

		public DateTime CreatedAt { get; set; }

		public DateTime? UpdatedAt { get; set; }
	}
}