namespace VDCD.Entities.DTO.Response
{
    public class BookingRoomResponse
    {
        public int Id { get; set; }
        public int BookingId { get; set; }
        public int RoomId { get; set; }
        public string? RoomNumber { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
    }

    public class BookingResponse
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
        public string Status { get; set; } = null!;
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<BookingRoomResponse> BookingRooms { get; set; } = new();
    }

    /// <summary>
    /// Một ô trong calendar phòng: trạng thái 1 phòng trong 1 ngày.
    /// </summary>
    public class CalendarRoomDayResponse
    {
        public DateTime Date { get; set; }
        public int RoomId { get; set; }
        public bool IsOccupied { get; set; }
        public bool IsReserved { get; set; }
        public bool IsAvailable { get; set; }
        public int? BookingId { get; set; }
        public string? BookingCode { get; set; }
        public string? CustomerName { get; set; }
        public string RoomStatus { get; set; } = null!;
    }

    public class CalendarRoomResponse
    {
        public int RoomId { get; set; }
        public string RoomNumber { get; set; } = null!;
        public string? RoomName { get; set; }
        public string? Floor { get; set; }
        public string RoomStatus { get; set; } = null!;
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public List<CalendarRoomDayResponse> Days { get; set; } = new();
    }

    public class CalendarResponse
    {
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public List<DateTime> Dates { get; set; } = new();
        public List<CalendarRoomResponse> Rooms { get; set; } = new();
        public List<BookingResponse> Bookings { get; set; } = new();
    }
}