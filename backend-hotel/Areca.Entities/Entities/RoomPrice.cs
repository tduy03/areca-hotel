namespace Areca.Entities.Entities
{
	public class RoomPrice
	{
		public int Id { get; set; }
		public int RoomTypeId { get; set; }
		public string Name { get; set; } = null!;
		public DateTime StartDate { get; set; }
		public DateTime EndDate { get; set; }
		public decimal Price { get; set; }
		public string PriceType { get; set; } = "DEFAULT";
		public int Priority { get; set; }
		public string Status { get; set; } = "ACTIVE";
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public RoomType? RoomType { get; set; }
	}
}