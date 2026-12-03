namespace Areca.Entities.DTO.Response
{
    public class RoomResponse
    {
        public int Id { get; set; }
        public int RoomTypeId { get; set; }
        public string RoomNumber { get; set; } = null!;
        public string? RoomName { get; set; }
        public string? Floor { get; set; }
        public string Status { get; set; } = null!;
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public RoomTypeSummary? RoomType { get; set; }
    }

    public class RoomPriceResponse
    {
        public int Id { get; set; }
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public string Name { get; set; } = null!;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal Price { get; set; }
        public string PriceType { get; set; } = null!;
        public int Priority { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    /// <summary>
    /// Giá của 1 ngày cho calendar giá (đã resolve theo priority/priceType).
    /// </summary>
    public class RoomPriceCalendarCell
    {
        public DateTime Date { get; set; }
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public decimal? Price { get; set; }
        public string? PriceType { get; set; }
        public int? RoomPriceId { get; set; }
        public bool IsWeekend { get; set; }
    }

    public class RoomPriceCalendarResponse
    {
        public List<RoomTypeSummary> RoomTypes { get; set; } = new();
        public List<RoomPriceCalendarCell> Cells { get; set; } = new();
    }

    /// <summary>
    /// Tồn kho 1 hạng phòng trong 1 ngày (màn hình Quỹ phòng - Giá phòng).
    /// </summary>
    public class RoomInventoryDayResponse
    {
        public DateTime Date { get; set; }
        public int RoomTypeId { get; set; }
        public string? RoomTypeName { get; set; }
        public int TotalRooms { get; set; }
        public int SoldCount { get; set; }
        public int HeldCount { get; set; }
        public int OutOfOrderCount { get; set; }
        public int ClosedCount { get; set; }
        public int AvailableCount { get; set; }
        public decimal OccupancyRate { get; set; }
        public int ExtraBedCount { get; set; }
    }

    public class RoomInventoryResponse
    {
        public List<RoomTypeSummary> RoomTypes { get; set; } = new();
        public List<RoomInventoryDayResponse> Days { get; set; } = new();
    }
}