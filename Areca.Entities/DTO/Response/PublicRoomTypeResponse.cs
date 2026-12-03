using System.Text.Json.Serialization;

namespace Areca.Entities.DTO.Response
{
    public class PublicRoomTypeResponse
    {
        public int Id { get; set; }
        public string Code { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? Description { get; set; }
        public decimal? Area { get; set; }
        public int? Bedrooms { get; set; }
        public int? Bathrooms { get; set; }
        public int? Beds { get; set; }
        public string? BedType { get; set; }
        public int? MaxAdults { get; set; }
        public int? MaxChildren { get; set; }
        public int? ExtraBeds { get; set; }
        public string Status { get; set; } = null!;

        [JsonPropertyName("vr360Url")]
        public string? VR360Url { get; set; }

        public decimal? MinPrice { get; set; }
        public int RoomCount { get; set; }
        public int FreeRooms { get; set; }
        public string? PrimaryImage { get; set; }

        /// <summary>Slug dùng cho URL public: /rooms/{slug}</summary>
        public string Slug => (Code ?? string.Empty).Trim().ToLowerInvariant();

        public List<RoomImageResponse> Images { get; set; } = new();
        public List<AmenityResponse> Amenities { get; set; } = new();
    }

    public class PublicRoomPriceResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal Price { get; set; }
        public string PriceType { get; set; } = "DEFAULT";
    }

    public class PublicRoomTypeDetailResponse : PublicRoomTypeResponse
    {
        /// <summary>Bảng giá theo mùa đang áp dụng của loại phòng</summary>
        public List<PublicRoomPriceResponse> Prices { get; set; } = new();
    }
}
