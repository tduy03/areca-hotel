using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.Entities;

public class MediaAsset
{
    public int Id { get; set; }

    [Required]
    [MaxLength(250)]
    public string Name { get; set; } = "";

    [Required]
    [MaxLength(500)]
    public string Url { get; set; } = "";

    [MaxLength(60)]
    public string Category { get; set; } = "OTHER";

    [MaxLength(100)]
    public string? AltText { get; set; }

    public int SortOrder { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
