namespace VDCD.Entities.Entities
{
	public class Booking
	{
		public int Id { get; set; }
		public string BookingCode { get; set; } = null!;
		public string CustomerName { get; set; } = null!;
		public string? CustomerEmail { get; set; }
		public string? CustomerPhone { get; set; }
		public DateTime CheckInDate { get; set; }
		public DateTime CheckOutDate { get; set; }
		public int AdultCount { get; set; }
		public int ChildCount { get; set; }
		public decimal TotalPrice { get; set; }
		public string Status { get; set; } = "PENDING";
		public string? Note { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public ICollection<BookingRoom> BookingRooms { get; set; } = new List<BookingRoom>();
	}
}