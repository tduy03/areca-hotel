namespace Areca.Entities.DTO.Response
{
    public class BookingRoomResponse
    {
        public int Id { get; set; }
        public int BookingId { get; set; }
        public int RoomId { get; set; }
        public string? RoomNumber { get; set; }
        public string? RoomName { get; set; }
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTime? CheckInAt { get; set; }
        public DateTime? CheckOutAt { get; set; }
    }

    public class BookingResponse
    {
        public int Id { get; set; }
        public string BookingCode { get; set; } = null!;
        public int? CustomerId { get; set; }
        public string CustomerName { get; set; } = null!;
        public string? CustomerEmail { get; set; }
        public string? CustomerPhone { get; set; }
        public string? CustomerAddress { get; set; }
        public string? Channel { get; set; }
        public string? SaleStaff { get; set; }
        public string? PaymentGroupId { get; set; }
        public DateTime CheckInDate { get; set; }
        public DateTime CheckOutDate { get; set; }
        public int AdultCount { get; set; }
        public int ChildCount { get; set; }
        public int BabyCount { get; set; }
        public int RoomCount { get; set; }
        public int? RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public bool IsRoomAssigned { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public decimal Surcharge { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal Deposit { get; set; }
        /// <summary>Tổng số tiền đã thực thu (= Deposit). Dùng cho calendar / badge thanh toán.</summary>
        public decimal PaidAmount { get; set; }
        public decimal PayableAmount { get; set; }
        public decimal RemainingAmount { get; set; }
        public string? PaymentMethod { get; set; }
        public bool RequireInvoice { get; set; }
        public bool IsVatIncluded { get; set; }
        public string? InvoiceInfo { get; set; }
        public string? VatInvoiceCode { get; set; }
        public string? SpecialRequest { get; set; }
        public string? InternalNote { get; set; }
        public string Status { get; set; } = null!;
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<BookingRoomResponse> BookingRooms { get; set; } = new();
        /// <summary>Lịch sử thanh toán tại quầy (chỉ nạp khi Include BookingPayments).</summary>
        public List<PaymentResponse> Payments { get; set; } = new();
    }

    /// <summary>
    /// Một ô trong calendar phòng: trạng thái 1 phòng trong 1 ngày.
    /// </summary>
    public class CalendarRoomDayResponse
    {
        public DateTime Date { get; set; }
        public int RoomId { get; set; }
        public bool IsOccupied { get; set; }
        public bool IsReserved { get; set; }
        public bool IsAvailable { get; set; }
        public int? BookingId { get; set; }
        public string? BookingCode { get; set; }
        public string? CustomerName { get; set; }
        public string RoomStatus { get; set; } = null!;
    }

    public class CalendarRoomResponse
    {
        public int RoomId { get; set; }
        public string RoomNumber { get; set; } = null!;
        public string? RoomName { get; set; }
        public string? Floor { get; set; }
        public string RoomStatus { get; set; } = null!;
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public List<CalendarRoomDayResponse> Days { get; set; } = new();
    }

    public class CalendarResponse
    {
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public List<DateTime> Dates { get; set; } = new();
        public List<CalendarRoomResponse> Rooms { get; set; } = new();
        public List<BookingResponse> Bookings { get; set; } = new();
    }

    public class DailyPriceDetail
    {
        public DateTime Date { get; set; }
        public decimal Price { get; set; }
    }

    public class BookingPricePreviewResponse
    {
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public int Nights { get; set; }
        public int RoomCount { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public List<DailyPriceDetail> DailyPrices { get; set; } = new();
    }

    public class BookingPaymentLinkResponse
    {
        public long Id { get; set; }
        public int BookingId { get; set; }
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

    /// <summary>
    /// 1 dòng lịch sử thanh toán (thu tại quầy) của booking.
    /// </summary>
    public class PaymentResponse
    {
        public int Id { get; set; }
        public int BookingId { get; set; }
        public string? BookingCode { get; set; }
        public string Type { get; set; } = null!;
        public string Method { get; set; } = null!;
        public decimal Amount { get; set; }
        public string Status { get; set; } = null!;
        public string? Note { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class BookingPaymentStatusResponse
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public string? Status { get; set; }
        public decimal? Amount { get; set; }
        public long? OrderCode { get; set; }
        public DateTime? PaidAt { get; set; }
    }
}