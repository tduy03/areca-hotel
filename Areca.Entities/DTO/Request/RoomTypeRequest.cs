using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Areca.Entities.DTO.Request
{
    public class RoomTypeImageRequest
    {
        public string ImageUrl { get; set; } = null!;
        public string? ThumbnailUrl { get; set; }
        public bool IsPrimary { get; set; }
        public int SortOrder { get; set; }
    }

    public class RoomTypeCreateRequest
    {
        [Required(ErrorMessage = "Mã loại phòng không được để trống")]
        [StringLength(50, ErrorMessage = "Mã loại phòng không được quá 50 ký tự")]
        public string Code { get; set; } = null!;

        [Required(ErrorMessage = "Tên loại phòng không được để trống")]
        [StringLength(200, ErrorMessage = "Tên loại phòng không được quá 200 ký tự")]
        public string Name { get; set; } = null!;

        public decimal? Area { get; set; }
        public int? Bedrooms { get; set; }
        public int? Bathrooms { get; set; }
        public int? Beds { get; set; }

        [StringLength(100, ErrorMessage = "Loại giường không được quá 100 ký tự")]
        public string? BedType { get; set; }

        public int? MaxAdults { get; set; }
        public int? MaxChildren { get; set; }
        public int? ExtraBeds { get; set; }
        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = "ACTIVE";

        [StringLength(5000, ErrorMessage = "Nội dung VR360 không được quá 5000 ký tự")]
        [JsonPropertyName("vr360Url")]
        public string? VR360Url { get; set; }

        [StringLength(100, ErrorMessage = "View phòng không được quá 100 ký tự")]
        public string? ViewType { get; set; }

        public List<RoomTypeImageRequest> Images { get; set; } = new();
        public List<int> AmenityIds { get; set; } = new();
    }

    public class RoomTypeUpdateRequest
    {
        [StringLength(50, ErrorMessage = "Mã loại phòng không được quá 50 ký tự")]
        public string? Code { get; set; }

        [StringLength(200, ErrorMessage = "Tên loại phòng không được quá 200 ký tự")]
        public string? Name { get; set; }

        public decimal? Area { get; set; }
        public int? Bedrooms { get; set; }
        public int? Bathrooms { get; set; }
        public int? Beds { get; set; }

        [StringLength(100, ErrorMessage = "Loại giường không được quá 100 ký tự")]
        public string? BedType { get; set; }

        public int? MaxAdults { get; set; }
        public int? MaxChildren { get; set; }
        public int? ExtraBeds { get; set; }
        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string? Status { get; set; }

        [StringLength(5000, ErrorMessage = "Nội dung VR360 không được quá 5000 ký tự")]
        [JsonPropertyName("vr360Url")]
        public string? VR360Url { get; set; }

        [StringLength(100, ErrorMessage = "View phòng không được quá 100 ký tự")]
        public string? ViewType { get; set; }

        public List<RoomTypeImageRequest>? Images { get; set; }
        public List<int>? AmenityIds { get; set; }
    }

    public class RoomTypeFilterRequest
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

        public string? Status { get; set; }

        public bool? HasRooms { get; set; }

        public string? SortBy { get; set; } = "CreatedAt";

        public bool IsDescending { get; set; } = true;
    }
}