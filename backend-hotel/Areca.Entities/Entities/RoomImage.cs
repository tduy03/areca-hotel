namespace Areca.Entities.Entities
{
	public class RoomImage
	{
		public int Id { get; set; }
		public int RoomTypeId { get; set; }
		public string ImageUrl { get; set; } = null!;
		public string? ThumbnailUrl { get; set; }
		public bool IsPrimary { get; set; }
		public int SortOrder { get; set; }
		public RoomType? RoomType { get; set; }
	}
}