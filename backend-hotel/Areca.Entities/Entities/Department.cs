namespace Areca.Entities.Entities
{
	public class Department
	{
		public int Id { get; set; }
		public string Code { get; set; } = null!;
		public string Name { get; set; } = null!;
		public string? ManagerName { get; set; }
		public string? WorkGroup { get; set; }
		public string? ImageUrl { get; set; }
		public string? Description { get; set; }
		public string Status { get; set; } = "ACTIVE";
		public int SortOrder { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
		public ICollection<User> Users { get; set; } = new List<User>();
	}
}
