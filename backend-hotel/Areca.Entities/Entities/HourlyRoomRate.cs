namespace Areca.Entities.Entities;

public class HourlyRoomRate
{
    public int Id { get; set; }
    public int RoomTypeId { get; set; }
    public string Name { get; set; } = null!;
    public int StartHour { get; set; }
    public int EndHour { get; set; }
    public decimal Price { get; set; }
    public string Status { get; set; } = "ACTIVE";
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public RoomType? RoomType { get; set; }
}