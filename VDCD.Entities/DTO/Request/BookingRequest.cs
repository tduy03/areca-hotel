using System.ComponentModel.DataAnnotations;

namespace VDCD.Entities.DTO.Request
{
    public class BookingCreateRequest
    {
        [Required(ErrorMessage = "Tên khách hàng không được để trống")]
        [StringLength(150, ErrorMessage = "Tên khách hàng không được quá 150 ký tự")]
        public string CustomerName { get; set; } = null!;

        [StringLength(150, ErrorMessage = "Email không được quá 150 ký tự")]
        public string? CustomerEmail { get; set; }

        [StringLength(20, ErrorMessage = "Số điện thoại không được quá 20 ký tự")]
        public string? CustomerPhone { get; set; }

        public DateTime CheckInDate { get; set; }

        public DateTime CheckOutDate { get; set; }

        public int AdultCount { get; set; } = 1;

        public int ChildCount { get; set; }

        [StringLength(500, ErrorMessage = "Ghi chú không được quá 500 ký tự")]
        public string? Note { get; set; }

        [MinLength(1, ErrorMessage = "Booking phải có ít nhất 1 phòng")]
        public List<int> RoomIds { get; set; } = new();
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