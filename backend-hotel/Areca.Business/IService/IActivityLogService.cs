using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
	public interface IActivityLogService
	{
		Task LogAsync(int? userId,
					  string action,
					  string? entityName = null,
					  string? entityId = null,
					  string? description = null,
					  string? ipAddress = null,
					  string? userAgent = null);

		/// <summary>
		/// Ghi nhật ký từ client (module = EntityName)
		/// </summary>
		Task<ActivityLogResponse> LogFromClientAsync(int? userId, CreateActivityLogRequest request, string? ipAddress, string? userAgent);

		Task<PagedResult<ActivityLogResponse>> GetPagedAsync(GetActivityLogsRequest request);

		Task<int> ClearAsync(ClearActivityLogsRequest request);
	}
}
