using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request
{
    public class AmenityCreateRequest
    {
        [Required(ErrorMessage = "Mã tiện nghi không được để trống")]
        [StringLength(50, ErrorMessage = "Mã tiện nghi không được quá 50 ký tự")]
        public string Code { get; set; } = null!;

        [Required(ErrorMessage = "Tên tiện nghi không được để trống")]
        [StringLength(200, ErrorMessage = "Tên tiện nghi không được quá 200 ký tự")]
        public string Name { get; set; } = null!;

        [StringLength(100, ErrorMessage = "Icon không được quá 100 ký tự")]
        public string? Icon { get; set; }

        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = "ACTIVE";

        public int SortOrder { get; set; }
    }

    public class AmenityUpdateRequest
    {
        [StringLength(50, ErrorMessage = "Mã tiện nghi không được quá 50 ký tự")]
        public string? Code { get; set; }

        [StringLength(200, ErrorMessage = "Tên tiện nghi không được quá 200 ký tự")]
        public string? Name { get; set; }

        [StringLength(100, ErrorMessage = "Icon không được quá 100 ký tự")]
        public string? Icon { get; set; }

        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string? Status { get; set; }

        public int? SortOrder { get; set; }
    }

    public class AmenityFilterRequest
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

        public string? SortBy { get; set; } = "CreatedAt";

        public bool IsDescending { get; set; } = true;
    }
}