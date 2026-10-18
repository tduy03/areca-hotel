using System.ComponentModel.DataAnnotations;

namespace VDCD.Entities.DTO.Request
{
    public class RoomPriceCreateRequest
    {
        [Required(ErrorMessage = "Loại phòng không được để trống")]
        public int RoomTypeId { get; set; }

        [StringLength(200, ErrorMessage = "Tên bảng giá không được quá 200 ký tự")]
        public string? Name { get; set; }

        [Required(ErrorMessage = "Ngày bắt đầu không được để trống")]
        public DateTime StartDate { get; set; }

        [Required(ErrorMessage = "Ngày kết thúc không được để trống")]
        public DateTime EndDate { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Giá phải >= 0")]
        public decimal Price { get; set; }

        [StringLength(20, ErrorMessage = "Loại giá không hợp lệ")]
        public string PriceType { get; set; } = "DEFAULT";

        public int Priority { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = "ACTIVE";
    }

    public class RoomPriceUpdateRequest
    {
        public int? RoomTypeId { get; set; }

        [StringLength(200, ErrorMessage = "Tên bảng giá không được quá 200 ký tự")]
        public string? Name { get; set; }

        public DateTime? StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Giá phải >= 0")]
        public decimal? Price { get; set; }

        [StringLength(20, ErrorMessage = "Loại giá không hợp lệ")]
        public string? PriceType { get; set; }

        public int? Priority { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string? Status { get; set; }
    }

    public class RoomPriceFilterRequest
    {
        private int _pageNumber = 1;
        private int _pageSize = 10;

        public int PageNumber
        {
            get => _pageNumber;
            set => _pageNumber = value > 0 ? value : 1;
        }

        public int? Page
        {
            get => _pageNumber;
            set
            {
                if (value.HasValue && value.Value > 0)
                    _pageNumber = value.Value;
            }
        }

        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value > 0 ? (value > 100 ? 100 : value) : 10;
        }

        public int? RoomTypeId { get; set; }

        public DateTime? FromDate { get; set; }

        public DateTime? ToDate { get; set; }

        public string? PriceType { get; set; }

        public string? Status { get; set; }

        public string? SortBy { get; set; } = "CreatedAt";

        public bool IsDescending { get; set; } = true;
    }

    /// <summary>
    /// Cập nhật giá cho một khoảng ngày (dùng trong calendar giá).
    /// </summary>
    public class UpdateRoomPricesRangeRequest
    {
        [Required(ErrorMessage = "Loại phòng không được để trống")]
        public int RoomTypeId { get; set; }

        [Required(ErrorMessage = "Ngày bắt đầu không được để trống")]
        public DateTime StartDate { get; set; }

        [Required(ErrorMessage = "Ngày kết thúc không được để trống")]
        public DateTime EndDate { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Giá phải >= 0")]
        public decimal Price { get; set; }

        [StringLength(20, ErrorMessage = "Loại giá không hợp lệ")]
        public string PriceType { get; set; } = "DEFAULT";

        public int Priority { get; set; }

        [StringLength(200, ErrorMessage = "Tên bảng giá không được quá 200 ký tự")]
        public string? Name { get; set; }

        public bool OverrideExisting { get; set; }
    }
}