using System.ComponentModel.DataAnnotations;

namespace Areca.Entities.DTO.Request;

public class AdditionalServiceRequest
{
    [Required, StringLength(50)] public string Code { get; set; } = null!;
    [Required, StringLength(200)] public string Name { get; set; } = null!;
    public string? Description { get; set; }
    [Range(0, double.MaxValue)] public decimal Price { get; set; }
    [StringLength(20)] public string Status { get; set; } = "ACTIVE";
    public int SortOrder { get; set; }
}
