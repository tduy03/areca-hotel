namespace Areca.Entities.Entities;

public class ReceiptConfig
{
    public int Id { get; set; }
    public string CompanyName { get; set; } = null!;
    public string? TaxCode { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Website { get; set; }
    public string InvoicePrefix { get; set; } = "HD";
    public decimal TaxRate { get; set; }
    public string? LogoUrl { get; set; }
    public string? FooterMessage { get; set; }
    public string? SignatureName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}