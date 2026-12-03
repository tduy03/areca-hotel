namespace Areca.Entities.Entities
{
    /// <summary>
    /// Tồn kho / trạng thái bán của 1 hạng phòng trong 1 ngày (dùng cho màn hình Quỹ phòng - Giá phòng).
    /// Mỗi cặp (RoomTypeId, Date) chỉ có tối đa 1 dòng.
    /// </summary>
    public class RoomInventoryDay
    {
        public int Id { get; set; }

        public int RoomTypeId { get; set; }

        /// <summary>Ngày áp dụng (phần giờ không có ý nghĩa).</summary>
        public DateTime Date { get; set; }

        /// <summary>Số phòng đã bán (khách đã chốt/đặt trong ngày).</summary>
        public int SoldCount { get; set; }

        /// <summary>Số phòng tạm giữ.</summary>
        public int HeldCount { get; set; }

        /// <summary>Số phòng hỏng (không bán được).</summary>
        public int OutOfOrderCount { get; set; }

        /// <summary>Số phòng đóng bán (stop-sell).</summary>
        public int ClosedCount { get; set; }

        /// <summary>Số giường phụ còn bán được.</summary>
        public int ExtraBedCount { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public RoomType? RoomType { get; set; }
    }
}
