namespace Areca.Entities.Entities;

public class BankAccount
{
    public int Id { get; set; }
    public string BankName { get; set; } = null!;
    public string? BranchName { get; set; }
    public string AccountNumber { get; set; } = null!;
    public string AccountHolderName { get; set; } = null!;
    public string? BankCode { get; set; }
    public string? SwiftCode { get; set; }
    public bool IsDefault { get; set; }
    public string Status { get; set; } = "ACTIVE";
    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}