namespace Areca.Entities.Entities;

public class InventoryAsset
{
    public int Id { get; set; }
    public string Code { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string? SerialNumber { get; set; }
    public string? Location { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal PurchasePrice { get; set; }
    public string Condition { get; set; } = "GOOD";
    public string Status { get; set; } = "IN_STOCK";
    public string? Note { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}