using System.ComponentModel.DataAnnotations;

namespace VDCD.Entities.DTO.Request
{
    public class BookingCreateRequest
    {
        // Customer reference (optional - if not provided, will find/create by email/phone)
        public int? CustomerId { get; set; }

        [Required(ErrorMessage = "Tên khách hàng không được để trống")]
        [StringLength(150, ErrorMessage = "Tên khách hàng không được quá 150 ký tự")]
        public string CustomerName { get; set; } = null!;

        [StringLength(150, ErrorMessage = "Email không được quá 150 ký tự")]
        public string? CustomerEmail { get; set; }

        [StringLength(20, ErrorMessage = "Số điện thoại không được quá 20 ký tự")]
        public string? CustomerPhone { get; set; }

        [StringLength(250, ErrorMessage = "Địa chỉ không được quá 250 ký tự")]
        public string? CustomerAddress { get; set; }

        [StringLength(50, ErrorMessage = "Kênh đặt không được quá 50 ký tự")]
        public string? Channel { get; set; }

        [StringLength(100, ErrorMessage = "Sale phụ trách không được quá 100 ký tự")]
        public string? SaleStaff { get; set; }

        public DateTime CheckInDate { get; set; }

        public DateTime CheckOutDate { get; set; }

        public int AdultCount { get; set; } = 1;

        public int ChildCount { get; set; }

        public int BabyCount { get; set; }

        [StringLength(500, ErrorMessage = "Ghi chú không được quá 500 ký tự")]
        public string? Note { get; set; }

        /// <summary>
        /// Tích chọn "Xếp phòng": gán phòng ngay lập tức và booking ở trạng thái CONFIRMED.
        /// Nếu không tích: không gán phòng, status = PENDING (đơn xử lý).
        /// </summary>
        public bool IsRoomAssigned { get; set; }

        public int? RoomTypeId { get; set; }

        public int RoomCount { get; set; } = 1;

        /// <summary>Đơn giá/đêm (khi chưa xếp phòng hoặc nhập giá tay). Có thể để 0 để hệ thống tự tính.</summary>
        public decimal UnitPrice { get; set; }

        public decimal Surcharge { get; set; }

        public decimal DiscountAmount { get; set; }

        public decimal Deposit { get; set; }

        [StringLength(50, ErrorMessage = "Hình thức thanh toán không được quá 50 ký tự")]
        public string? PaymentMethod { get; set; }

        public bool RequireInvoice { get; set; }

        public bool IsVatIncluded { get; set; }

        [StringLength(500, ErrorMessage = "Thông tin xuất hóa đơn không được quá 500 ký tự")]
        public string? InvoiceInfo { get; set; }

        [StringLength(50, ErrorMessage = "Mã hóa đơn VAT không được quá 50 ký tự")]
        public string? VatInvoiceCode { get; set; }

        [StringLength(500, ErrorMessage = "Yêu cầu riêng không được quá 500 ký tự")]
        public string? SpecialRequest { get; set; }

        [StringLength(500, ErrorMessage = "Ghi chú nội bộ không được quá 500 ký tự")]
        public string? InternalNote { get; set; }

        public List<int> RoomIds { get; set; } = new();
    }

    public class BookingFilterRequest
    {
        public string? Tab { get; set; }
        public string? Search { get; set; }
        public DateTime? CheckInDateFrom { get; set; }
        public DateTime? CheckInDateTo { get; set; }
        public int? RoomTypeId { get; set; }
        public string? Status { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class BookingConfirmRequest
    {
        public List<int>? RoomIds { get; set; }
    }

    public class BookingPricePreviewRequest
    {
        [Required]
        public int RoomTypeId { get; set; }

        [Required]
        public DateTime CheckInDate { get; set; }

        [Required]
        public DateTime CheckOutDate { get; set; }

        public int RoomCount { get; set; } = 1;

        public decimal? CustomUnitPrice { get; set; }
    }

    public class BookingRescheduleRequest
    {
        public DateTime CheckInDate { get; set; }

        public DateTime CheckOutDate { get; set; }
    }

    public class BookingChangeRoomRequest
    {
        public int RoomId { get; set; }

        public int NewRoomId { get; set; }
    }

    public class BookingStatusRequest
    {
        [Required(ErrorMessage = "Trạng thái không được để trống")]
        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = null!;
    }
}