namespace Areca.Entities.Entities;

public class StockVoucherItem
{
    public int Id { get; set; }
    public int StockVoucherId { get; set; }
    public int? InventoryProductId { get; set; }
    public int? InventoryAssetId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public string? Note { get; set; }
    public StockVoucher StockVoucher { get; set; } = null!;
    public InventoryProduct? InventoryProduct { get; set; }
    public InventoryAsset? InventoryAsset { get; set; }
}