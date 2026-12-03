namespace Areca.Entities.Entities
{
	public class Amenity
	{
		public int Id { get; set; }
		public string Code { get; set; } = null!;
		public string Name { get; set; } = null!;
		public string? Icon { get; set; }
		public string? Description { get; set; }
		public string Status { get; set; } = "ACTIVE";
		public int SortOrder { get; set; }
		/// <summary>Nhóm: AMENITY (Tiện nghi) hoặc EXTRA (Dịch vụ tiện ích bổ sung)</summary>
		public string Group { get; set; } = "AMENITY";
		/// <summary>Giá tham khảo (dùng cho dịch vụ tiện ích bổ sung)</summary>
		public decimal? Price { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public ICollection<RoomTypeAmenity> RoomTypeAmenities { get; set; } = new List<RoomTypeAmenity>();
	}
}