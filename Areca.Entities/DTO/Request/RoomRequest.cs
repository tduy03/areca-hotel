using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request
{
    public class RoomCreateRequest
    {
        [Required(ErrorMessage = "Loại phòng không được để trống")]
        public int RoomTypeId { get; set; }

        [Required(ErrorMessage = "Số phòng không được để trống")]
        [StringLength(20, ErrorMessage = "Số phòng không được quá 20 ký tự")]
        public string RoomNumber { get; set; } = null!;

        [StringLength(100, ErrorMessage = "Tên phòng không được quá 100 ký tự")]
        public string? RoomName { get; set; }

        [StringLength(20, ErrorMessage = "Tầng không được quá 20 ký tự")]
        public string? Floor { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = "AVAILABLE";

        public string? Note { get; set; }
    }

    public class RoomUpdateRequest
    {
        public int? RoomTypeId { get; set; }

        [StringLength(20, ErrorMessage = "Số phòng không được quá 20 ký tự")]
        public string? RoomNumber { get; set; }

        [StringLength(100, ErrorMessage = "Tên phòng không được quá 100 ký tự")]
        public string? RoomName { get; set; }

        [StringLength(20, ErrorMessage = "Tầng không được quá 20 ký tự")]
        public string? Floor { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string? Status { get; set; }

        public string? Note { get; set; }
    }

    public class RoomFilterRequest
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

        public string? Keyword { get; set; }

        public string? Search
        {
            get => Keyword;
            set => Keyword = value;
        }

        public int? RoomTypeId { get; set; }

        public string? Floor { get; set; }

        public string? Status { get; set; }

        public string? SortBy { get; set; } = "CreatedAt";

        public bool IsDescending { get; set; } = true;
    }
}