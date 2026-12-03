using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.Entities;

public class Service
{
    public int Id { get; set; }

    [Required]
    [MaxLength(180)]
    public string Name { get; set; } = "";

    [Required]
    [MaxLength(180)]
    public string Slug { get; set; } = "";

    [MaxLength(500)]
    public string? Summary { get; set; }

    public string? Content { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [MaxLength(60)]
    public string? Category { get; set; }

    public int SortOrder { get; set; }

    public bool IsPublished { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
