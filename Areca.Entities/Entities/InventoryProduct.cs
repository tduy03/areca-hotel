namespace Areca.Entities.Entities;

public class InventoryProduct
{
    public int Id { get; set; }
    public string Code { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string Unit { get; set; } = "CÁI";
    public decimal UnitPrice { get; set; }
    public int Stock { get; set; }
    public int MinStock { get; set; }
    public string Status { get; set; } = "ACTIVE";
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}