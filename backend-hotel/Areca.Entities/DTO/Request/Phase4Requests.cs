using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request;

public class BankAccountRequest
{
    [Required, StringLength(200)] public string BankName { get; set; } = null!;
    [StringLength(200)] public string? BranchName { get; set; }
    [Required, StringLength(50)] public string AccountNumber { get; set; } = null!;
    [Required, StringLength(200)] public string AccountHolderName { get; set; } = null!;
    [StringLength(50)] public string? BankCode { get; set; }
    [StringLength(20)] public string? SwiftCode { get; set; }
    public bool IsDefault { get; set; }
    public string Status { get; set; } = "ACTIVE";
    public int SortOrder { get; set; }
}

public class HourlyRoomRateRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Vui chọn hạng phòng")] public int RoomTypeId { get; set; }
    [Required, StringLength(200)] public string Name { get; set; } = null!;
    [Range(1, 24, ErrorMessage = "Giờ bắt đầu phải từ 1 đến 24")] public int StartHour { get; set; }
    [Range(2, 24, ErrorMessage = "Giờ kết thúc phải từ 2 đến 24")] public int EndHour { get; set; }
    [Range(0.01, double.MaxValue, ErrorMessage = "Giá giờ phải lớn hơn 0")] public decimal Price { get; set; }
    public string Status { get; set; } = "ACTIVE";
}

public class ReceiptConfigRequest
{
    [Required, StringLength(200)] public string CompanyName { get; set; } = null!;
    [StringLength(50)] public string? TaxCode { get; set; }
    [StringLength(500)] public string? Address { get; set; }
    [StringLength(30)] public string? Phone { get; set; }
    [StringLength(100)] public string? Email { get; set; }
    [StringLength(200)] public string? Website { get; set; }
    [Required, StringLength(10)] public string InvoicePrefix { get; set; } = "HD";
    [Range(0, 100, ErrorMessage = "Thuế suất phải từ 0 đến 100")] public decimal TaxRate { get; set; }
    [StringLength(500)] public string? LogoUrl { get; set; }
    [StringLength(500)] public string? FooterMessage { get; set; }
    [StringLength(200)] public string? SignatureName { get; set; }
}

public class BreakfastRequest
{
    [Required, StringLength(50)] public string Code { get; set; } = null!;
    [Required, StringLength(200)] public string Name { get; set; } = null!;
    [StringLength(1000)] public string? Description { get; set; }
    [Range(0, double.MaxValue)] public decimal Price { get; set; }
    public string Status { get; set; } = "ACTIVE";
    public int SortOrder { get; set; }
}

public class RoomTypeBreakfastRequest
{
    [Range(1, int.MaxValue)] public int BreakfastId { get; set; }
    [Range(0, double.MaxValue)] public decimal? PriceOverride { get; set; }
    public bool IsIncluded { get; set; } = true;
}

public class InventoryProductRequest
{
    [Required, StringLength(50)] public string Code { get; set; } = null!;
    [Required, StringLength(200)] public string Name { get; set; } = null!;
    [Required, StringLength(20)] public string Unit { get; set; } = "CÁI";
    [Range(0, double.MaxValue)] public decimal UnitPrice { get; set; }
    [Range(0, int.MaxValue)] public int Stock { get; set; }
    [Range(0, int.MaxValue)] public int MinStock { get; set; }
    public string Status { get; set; } = "ACTIVE";
}

public class InventoryAssetRequest
{
    [Required, StringLength(50)] public string Code { get; set; } = null!;
    [Required, StringLength(200)] public string Name { get; set; } = null!;
    [StringLength(100)] public string? SerialNumber { get; set; }
    [StringLength(200)] public string? Location { get; set; }
    public DateTime? PurchaseDate { get; set; }
    [Range(0, double.MaxValue)] public decimal PurchasePrice { get; set; }
    public string Condition { get; set; } = "GOOD";
    public string Status { get; set; } = "IN_STOCK";
    [StringLength(1000)] public string? Note { get; set; }
}

public class StockVoucherItemRequest
{
    public int? InventoryProductId { get; set; }
    public int? InventoryAssetId { get; set; }
    [Range(1, int.MaxValue, ErrorMessage = "Số lượng phải lớn hơn 0")] public int Quantity { get; set; }
    [Range(0, double.MaxValue)] public decimal UnitPrice { get; set; }
    [StringLength(500)] public string? Note { get; set; }
}

public class StockVoucherRequest
{
    [Required, RegularExpression("^(IN|OUT)$", ErrorMessage = "Loại phiếu không hợp lệ")] public string Type { get; set; } = "IN";
    public DateTime VoucherDate { get; set; } = DateTime.UtcNow;
    [StringLength(200)] public string? Supplier { get; set; }
    [StringLength(200)] public string? Department { get; set; }
    [StringLength(1000)] public string? Note { get; set; }
    [Required, MinLength(1, ErrorMessage = "Phiếu phải có ít nhất một mục")] public List<StockVoucherItemRequest> Items { get; set; } = new();
}