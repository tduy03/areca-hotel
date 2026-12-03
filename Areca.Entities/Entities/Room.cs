namespace Areca.Entities.Entities
{
	public class Room
	{
		public int Id { get; set; }
		public int RoomTypeId { get; set; }
		public string RoomNumber { get; set; } = null!;
		public string? RoomName { get; set; }
		public string? Floor { get; set; }
		public string Status { get; set; } = "AVAILABLE";
		public string? Note { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public RoomType? RoomType { get; set; }
		public ICollection<BookingRoom> BookingRooms { get; set; } = new List<BookingRoom>();
	}
}