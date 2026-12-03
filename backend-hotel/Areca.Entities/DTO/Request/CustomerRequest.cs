using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request
{
    public class CustomerFilterRequest
    {
        public string? Keyword { get; set; }
        public string? Gender { get; set; }
        public bool? HasBooking { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SortBy { get; set; }
        public bool IsDescending { get; set; } = true;
    }

    public class CustomerCreateRequest
    {
        [Required(ErrorMessage = "Họ tên không được để trống")]
        [StringLength(150, ErrorMessage = "Họ tên không được quá 150 ký tự")]
        public string FullName { get; set; } = null!;

        [StringLength(150, ErrorMessage = "Email không được quá 150 ký tự")]
        [EmailAddress(ErrorMessage = "Email không hợp lệ")]
        public string? Email { get; set; }

        [StringLength(20, ErrorMessage = "Số điện thoại không được quá 20 ký tự")]
        public string? Phone { get; set; }

        [StringLength(250, ErrorMessage = "Địa chỉ không được quá 250 ký tự")]
        public string? Address { get; set; }

        [StringLength(20, ErrorMessage = "CCCD/CMND không được quá 20 ký tự")]
        public string? IdCard { get; set; }

        public DateTime? DateOfBirth { get; set; }

        [StringLength(20, ErrorMessage = "Giới tính không được quá 20 ký tự")]
        public string? Gender { get; set; } // MALE, FEMALE, OTHER

        [StringLength(500, ErrorMessage = "Ghi chú không được quá 500 ký tự")]
        public string? Note { get; set; }
    }

    public class CustomerUpdateRequest
    {
        [StringLength(150, ErrorMessage = "Họ tên không được quá 150 ký tự")]
        public string? FullName { get; set; }

        [StringLength(150, ErrorMessage = "Email không được quá 150 ký tự")]
        [EmailAddress(ErrorMessage = "Email không hợp lệ")]
        public string? Email { get; set; }

        [StringLength(20, ErrorMessage = "Số điện thoại không được quá 20 ký tự")]
        public string? Phone { get; set; }

        [StringLength(250, ErrorMessage = "Địa chỉ không được quá 250 ký tự")]
        public string? Address { get; set; }

        [StringLength(20, ErrorMessage = "CCCD/CMND không được quá 20 ký tự")]
        public string? IdCard { get; set; }

        public DateTime? DateOfBirth { get; set; }

        [StringLength(20, ErrorMessage = "Giới tính không được quá 20 ký tự")]
        public string? Gender { get; set; }

        [StringLength(500, ErrorMessage = "Ghi chú không được quá 500 ký tự")]
        public string? Note { get; set; }
    }
}