namespace VDCD.Entities.Entities
{
	public class BookingRoom
	{
		public int Id { get; set; }
		public int BookingId { get; set; }
		public int RoomId { get; set; }
		public decimal UnitPrice { get; set; }
		public decimal TotalPrice { get; set; }
		public Booking? Booking { get; set; }
		public Room? Room { get; set; }
	}
}