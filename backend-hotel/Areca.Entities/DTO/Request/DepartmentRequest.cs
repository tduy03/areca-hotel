using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request
{
    public class DepartmentCreateRequest
    {
        [Required(ErrorMessage = "Mã phòng ban không được để trống")]
        [StringLength(50, ErrorMessage = "Mã phòng ban không được quá 50 ký tự")]
        public string Code { get; set; } = null!;

        [Required(ErrorMessage = "Tên phòng ban không được để trống")]
        [StringLength(200, ErrorMessage = "Tên phòng ban không được quá 200 ký tự")]
        public string Name { get; set; } = null!;

        [StringLength(200, ErrorMessage = "Người quản lý không được quá 200 ký tự")]
        public string? ManagerName { get; set; }

        [StringLength(200, ErrorMessage = "Nhóm công việc không được quá 200 ký tự")]
        public string? WorkGroup { get; set; }

        [StringLength(500, ErrorMessage = "Đường dẫn ảnh không được quá 500 ký tự")]
        public string? ImageUrl { get; set; }

        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string Status { get; set; } = "ACTIVE";

        public int SortOrder { get; set; }
    }

    public class DepartmentUpdateRequest
    {
        [StringLength(50, ErrorMessage = "Mã phòng ban không được quá 50 ký tự")]
        public string? Code { get; set; }

        [StringLength(200, ErrorMessage = "Tên phòng ban không được quá 200 ký tự")]
        public string? Name { get; set; }

        [StringLength(200, ErrorMessage = "Người quản lý không được quá 200 ký tự")]
        public string? ManagerName { get; set; }

        [StringLength(200, ErrorMessage = "Nhóm công việc không được quá 200 ký tự")]
        public string? WorkGroup { get; set; }

        [StringLength(500, ErrorMessage = "Đường dẫn ảnh không được quá 500 ký tự")]
        public string? ImageUrl { get; set; }

        public string? Description { get; set; }

        [StringLength(20, ErrorMessage = "Trạng thái không hợp lệ")]
        public string? Status { get; set; }

        public int? SortOrder { get; set; }
    }

    public class DepartmentFilterRequest
    {
        private int _pageNumber = 1;
        private int _pageSize = 10;

        public int PageNumber
        {
            get => _pageNumber;
            set => _pageNumber = value > 0 ? value : 1;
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

        public string? WorkGroup { get; set; }

        public string? SortBy { get; set; } = "CreatedAt";

        public bool IsDescending { get; set; } = true;
    }
}
