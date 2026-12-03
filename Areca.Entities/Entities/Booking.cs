namespace Areca.Entities.Entities
{
    public class Booking
    {
        public int Id { get; set; }
        public string BookingCode { get; set; } = null!;

        // Customer reference
        public int? CustomerId { get; set; }
        public Customer? Customer { get; set; }

        public string CustomerName { get; set; } = null!;
		public string? CustomerEmail { get; set; }
		public string? CustomerPhone { get; set; }
		public string? CustomerAddress { get; set; }
		public string? Channel { get; set; }
		public string? SaleStaff { get; set; }
		public DateTime CheckInDate { get; set; }
		public DateTime CheckOutDate { get; set; }
		public int AdultCount { get; set; }
		public int ChildCount { get; set; }
		public int BabyCount { get; set; }
		public int RoomCount { get; set; }
		public int? RoomTypeId { get; set; }
		public RoomType? RoomType { get; set; }
		public bool IsRoomAssigned { get; set; }
		public decimal UnitPrice { get; set; }
		public decimal TotalPrice { get; set; }
		public decimal Surcharge { get; set; }
		public decimal DiscountAmount { get; set; }
		public decimal Deposit { get; set; }
		public string? PaymentMethod { get; set; }
		public bool RequireInvoice { get; set; }
		public bool IsVatIncluded { get; set; }
		public string? InvoiceInfo { get; set; }
		public string? VatInvoiceCode { get; set; }
		public string? SpecialRequest { get; set; }
		public string? InternalNote { get; set; }
		public string? PaymentGroupId { get; set; }
		public string Status { get; set; } = "PENDING";
		public string? Note { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
        public ICollection<BookingRoom> BookingRooms { get; set; } = new List<BookingRoom>();
        public ICollection<BookingPaymentLink> BookingPaymentLinks { get; set; } = new List<BookingPaymentLink>();
        public ICollection<BookingNotification> BookingNotifications { get; set; } = new List<BookingNotification>();
        public ICollection<BookingPayment> BookingPayments { get; set; } = new List<BookingPayment>();
	}
}
