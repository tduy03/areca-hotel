namespace Areca.Entities.Entities
{
	/// <summary>
	/// Ghi nhận 1 lần thanh toán (tiền mặt / chuyển khoản / POS tại quầy) cho booking.
	/// Khác với BookingPaymentLink (dành cho PayOS online), bảng này lưu lịch sử thu tiền tại quầy.
	/// </summary>
	public class BookingPayment
	{
		public int Id { get; set; }

		public int BookingId { get; set; }
		public Booking Booking { get; set; } = null!;

		/// <summary>DEPOSIT (đặt cọc) | REMAINING (thanh toán phần còn lại).</summary>
		public string Type { get; set; } = "REMAINING";

		/// <summary>CASH | BANK_TRANSFER | POS | PAYOS.</summary>
		public string Method { get; set; } = "CASH";

		public decimal Amount { get; set; }

		/// <summary>SUCCESS | PENDING | FAILED | REFUNDED.</summary>
		public string Status { get; set; } = "SUCCESS";

		public string? Note { get; set; }

		/// <summary>Username của người ghi nhận (nếu có).</summary>
		public string? CreatedBy { get; set; }

		public DateTime CreatedAt { get; set; }
	}
}