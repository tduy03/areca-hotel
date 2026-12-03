namespace Areca.Entities.Entities;

public class StockVoucher
{
    public int Id { get; set; }
    public string VoucherCode { get; set; } = null!;
    public string Type { get; set; } = "IN";
    public string Status { get; set; } = "DRAFT";
    public DateTime VoucherDate { get; set; }
    public string? Supplier { get; set; }
    public string? Department { get; set; }
    public string? Note { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? ApprovedByAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public ICollection<StockVoucherItem> Items { get; set; } = new List<StockVoucherItem>();
}