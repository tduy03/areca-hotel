using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Areca.Entities.Enums;

namespace Areca.Entities.Entities
{
	public class User
	{
		public int Id { get; set; }
		public string UserName { get; set; } = null!;
		public string PasswordHash { get; set; } = null!;
		public string? Email { get; set; }
		public string? FullName { get; set; }
		public string? Phone { get; set; }
		public UserStatus Status { get; set; }
		public int? DepartmentId { get; set; }
		public Department? Department { get; set; }
		public DateTime CreatedAt { get; set; }
		public DateTime? UpdatedAt { get; set; }
        public ICollection<UserRole> UserRoles { get; set; }
        = new List<UserRole>();
    }
}
