namespace Areca.Entities.Entities
{
	public class BookingRoom
	{
		public int Id { get; set; }
		public int BookingId { get; set; }
		public int RoomId { get; set; }
		public decimal UnitPrice { get; set; }
		public decimal TotalPrice { get; set; }
		/// <summary>Thời điểm thực tế nhận phòng của riêng phòng này (null nếu chưa nhận).</summary>
		public DateTime? CheckInAt { get; set; }
		/// <summary>Thời điểm thực tế trả phòng của riêng phòng này (null nếu chưa trả).</summary>
		public DateTime? CheckOutAt { get; set; }
		public Booking? Booking { get; set; }
		public Room? Room { get; set; }
	}
}