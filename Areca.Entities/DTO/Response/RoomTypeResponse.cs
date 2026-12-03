using System.Text.Json.Serialization;

namespace Areca.Entities.DTO.Response
{
    public class AmenityResponse
    {
        public int Id { get; set; }
        public string Code { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? Icon { get; set; }
        public string? Description { get; set; }
        public string Status { get; set; } = null!;
        public int SortOrder { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class RoomImageResponse
    {
        public int Id { get; set; }
        public int RoomTypeId { get; set; }
        public string ImageUrl { get; set; } = null!;
        public string? ThumbnailUrl { get; set; }
        public bool IsPrimary { get; set; }
        public int SortOrder { get; set; }
    }

    public class RoomTypeResponse
    {
        public int Id { get; set; }
        public string Code { get; set; } = null!;
        public string Name { get; set; } = null!;
        public decimal? Area { get; set; }
        public int? Bedrooms { get; set; }
        public int? Bathrooms { get; set; }
        public int? Beds { get; set; }
        public string? BedType { get; set; }
        public int? MaxAdults { get; set; }
        public int? MaxChildren { get; set; }
        public int? ExtraBeds { get; set; }
        public string? Description { get; set; }
        public string Status { get; set; } = null!;

        [JsonPropertyName("vr360Url")]
        public string? VR360Url { get; set; }

        public string? ViewType { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<RoomImageResponse> Images { get; set; } = new();
        public List<AmenityResponse> Amenities { get; set; } = new();
        public int RoomCount { get; set; }
    }

    public class RoomTypeSummary
    {
        public int Id { get; set; }
        public string Code { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? ImageUrl { get; set; }
        public decimal? Area { get; set; }
        public int? Bedrooms { get; set; }
        public int? Bathrooms { get; set; }
        public int? Beds { get; set; }
        public string? BedType { get; set; }
        public int? MaxAdults { get; set; }
        public int? MaxChildren { get; set; }
        public int? ExtraBeds { get; set; }
        public string Status { get; set; } = null!;

        /// <summary>Tổng số phòng thuộc hạng phòng (fill ở một số API như calendar giá).</summary>
        public int RoomCount { get; set; }
    }
}