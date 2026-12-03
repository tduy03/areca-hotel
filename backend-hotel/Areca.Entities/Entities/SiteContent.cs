using System.ComponentModel.DataAnnotations;
namespace Areca.Entities.Entities;
public class SiteContent
{
    [Key]
    [MaxLength(80)]
    public string Key { get; set; } = string.Empty;

    [Required]
    public string Data { get; set; } = "{}";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
