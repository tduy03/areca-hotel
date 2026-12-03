namespace Areca.Entities.Entities;

public class RoomTypeBreakfast
{
    public int RoomTypeId { get; set; }
    public int BreakfastId { get; set; }
    public decimal? PriceOverride { get; set; }
    public bool IsIncluded { get; set; } = true;
    public RoomType RoomType { get; set; } = null!;
    public Breakfast Breakfast { get; set; } = null!;
}