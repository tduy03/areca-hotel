namespace Areca.Entities.Entities
{
	public class BookingPaymentLink
	{
		public long Id { get; set; }

		public int BookingId { get; set; }

		public Booking Booking { get; set; } = null!;

		public long OrderCode { get; set; }

		public string PaymentLinkId { get; set; } = string.Empty;

		public decimal Amount { get; set; }

		public string? CheckoutUrl { get; set; }

		public string? QrCode { get; set; }

		public string? ReturnUrl { get; set; }

		public string? CancelUrl { get; set; }

		public bool IsPaid { get; set; }

		public DateTime CreatedAt { get; set; }

		public DateTime? ExpiredAt { get; set; }

		public DateTime? PaidAt { get; set; }
	}
}
