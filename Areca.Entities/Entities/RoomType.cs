namespace Areca.Entities.Entities
{
	public class RoomType
	{
		public int Id { get; set; }
		public string Code { get; set; } = null!;
		public string Name { get; set; } = null!;
		public decimal? Area { get; set; }
		public int? Bedrooms { get; set; }
		public int? Bathrooms { get; set; }
		public int? Beds { get; set; }
		public string? BedType { get; set; }
		public int? MaxAdults { get; set; }
		public int? MaxChildren { get; set; }
		public int? ExtraBeds { get; set; }
		public string? Description { get; set; }
		public string Status { get; set; } = "ACTIVE";
		public string? VR360Url { get; set; }
		public string? ViewType { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public ICollection<RoomImage> RoomImages { get; set; } = new List<RoomImage>();
		public ICollection<RoomTypeAmenity> RoomTypeAmenities { get; set; } = new List<RoomTypeAmenity>();
		public ICollection<Room> Rooms { get; set; } = new List<Room>();
		public ICollection<RoomPrice> RoomPrices { get; set; } = new List<RoomPrice>();
		public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
	}
}