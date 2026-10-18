namespace VDCD.Entities.Entities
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
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public ICollection<RoomTypeAmenity> RoomTypeAmenities { get; set; } = new List<RoomTypeAmenity>();
	}
}