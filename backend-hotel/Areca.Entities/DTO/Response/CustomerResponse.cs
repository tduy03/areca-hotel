namespace Areca.Entities.DTO.Response
{
    public class CustomerResponse
    {
        public int Id { get; set; }
        public string FullName { get; set; } = null!;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? IdCard { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? Gender { get; set; }
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public int BookingCount { get; set; }
        public decimal TotalSpent { get; set; }
        public DateTime? LastBookingAt { get; set; }
    }

    public class CustomerBookingSummaryResponse
    {
        public int Id { get; set; }
        public string BookingCode { get; set; } = null!;
        public DateTime CheckInDate { get; set; }
        public DateTime CheckOutDate { get; set; }
        public string? RoomTypeName { get; set; }
        public int RoomCount { get; set; }
        public decimal PayableAmount { get; set; }
        public decimal Deposit { get; set; }
        public decimal RemainingAmount { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
    }
}