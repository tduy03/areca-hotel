using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.Entities;

public class AboutContent
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string SectionKey { get; set; } = "";

    [Required]
    [MaxLength(250)]
    public string Title { get; set; } = "";

    public string? Content { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    public int SortOrder { get; set; }

    public bool IsPublished { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
