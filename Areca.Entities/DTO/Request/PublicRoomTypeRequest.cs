namespace Areca.Entities.DTO.Request
{
    public class PublicRoomTypeFilterRequest
    {
        private int _pageNumber = 1;
        private int _pageSize = 9;

        public int PageNumber
        {
            get => _pageNumber;
            set => _pageNumber = value > 0 ? value : 1;
        }

        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value > 0 ? (value > 100 ? 100 : value) : 9;
        }

        public string? Keyword { get; set; }

        public int? MinAdults { get; set; }

        /// <summary>Ngày nhận phòng (định dạng yyyy-MM-dd)</summary>
        public DateTime? FromDate { get; set; }

        /// <summary>Ngày trả phòng (định dạng yyyy-MM-dd)</summary>
        public DateTime? ToDate { get; set; }

        public int? Adults { get; set; }

        public int? Children { get; set; }

        /// <summary>default | price_asc | price_desc | area_desc</summary>
        public string? SortBy { get; set; }
    }

    /// <summary>Bộ lọc cho API chi tiết loại phòng public (GET /api/public/roomtypes/{slug})</summary>
    public class PublicRoomTypeDetailRequest
    {
        /// <summary>Ngày nhận phòng (yyyy-MM-dd) - dùng để tính số phòng trống</summary>
        public DateTime? FromDate { get; set; }

        /// <summary>Ngày trả phòng (yyyy-MM-dd) - dùng để tính số phòng trống</summary>
        public DateTime? ToDate { get; set; }
    }
}
