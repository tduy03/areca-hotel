using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class DepartmentService : IDepartmentService
    {
        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public DepartmentService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<PagedResult<DepartmentResponse>> GetAllAsync(DepartmentFilterRequest? filter = null)
        {
            filter ??= new DepartmentFilterRequest();

            var query = _context.Departments.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Keyword))
            {
                var keyword = filter.Keyword.Trim().ToLower();
                query = query.Where(x =>
                    (x.Code != null && x.Code.ToLower().Contains(keyword)) ||
                    (x.Name != null && x.Name.ToLower().Contains(keyword)) ||
                    (x.ManagerName != null && x.ManagerName.ToLower().Contains(keyword)));
            }

            if (!string.IsNullOrWhiteSpace(filter.Status))
            {
                var status = filter.Status.Trim().ToUpper();
                query = query.Where(x => x.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(filter.WorkGroup))
            {
                var workGroup = filter.WorkGroup.Trim();
                query = query.Where(x => x.WorkGroup == workGroup);
            }

            var totalCount = await query.CountAsync();

            query = (filter.SortBy?.ToLower()) switch
            {
                "code" => filter.IsDescending ? query.OrderByDescending(x => x.Code) : query.OrderBy(x => x.Code),
                "name" => filter.IsDescending ? query.OrderByDescending(x => x.Name) : query.OrderBy(x => x.Name),
                "sortorder" => filter.IsDescending ? query.OrderByDescending(x => x.SortOrder) : query.OrderBy(x => x.SortOrder),
                "managername" => filter.IsDescending ? query.OrderByDescending(x => x.ManagerName) : query.OrderBy(x => x.ManagerName),
                "status" => filter.IsDescending ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
                _ => filter.IsDescending ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
            };

            var items = await query
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(x => new DepartmentResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    ManagerName = x.ManagerName,
                    WorkGroup = x.WorkGroup,
                    ImageUrl = x.ImageUrl,
                    Description = x.Description,
                    Status = x.Status,
                    SortOrder = x.SortOrder,
                    UserCount = x.Users.Count(),
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();

            return new PagedResult<DepartmentResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<DepartmentResponse?> GetAsync(int id)
        {
            return await _context.Departments
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new DepartmentResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    ManagerName = x.ManagerName,
                    WorkGroup = x.WorkGroup,
                    ImageUrl = x.ImageUrl,
                    Description = x.Description,
                    Status = x.Status,
                    SortOrder = x.SortOrder,
                    UserCount = x.Users.Count(),
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }

        public async Task<DepartmentResponse> CreateAsync(DepartmentCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var code = request.Code.Trim().ToUpper();
            if (await _context.Departments.AnyAsync(x => x.Code == code))
                throw new InvalidOperationException("Mã phòng ban đã tồn tại");

            var department = new Department
            {
                Code = code,
                Name = request.Name.Trim(),
                ManagerName = request.ManagerName?.Trim(),
                WorkGroup = request.WorkGroup?.Trim(),
                ImageUrl = request.ImageUrl?.Trim(),
                Description = request.Description?.Trim(),
                Status = NormalizeStatus(request.Status, "ACTIVE"),
                SortOrder = request.SortOrder,
                CreatedAt = DateTime.UtcNow
            };

            _context.Departments.Add(department);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateDepartment",
                "Department",
                department.Id.ToString(),
                $"Created department {department.Name} (Code: {department.Code})");

            return await GetAsync(department.Id) ?? throw new InvalidOperationException("Tạo phòng ban thất bại");
        }

        public async Task<DepartmentResponse> UpdateAsync(int id, DepartmentUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var department = await _context.Departments.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy phòng ban");

            if (!string.IsNullOrWhiteSpace(request.Code))
            {
                var code = request.Code.Trim().ToUpper();
                if (await _context.Departments.AnyAsync(x => x.Id != id && x.Code == code))
                    throw new InvalidOperationException("Mã phòng ban đã tồn tại");
                department.Code = code;
            }

            if (!string.IsNullOrWhiteSpace(request.Name))
                department.Name = request.Name.Trim();

            if (request.ManagerName != null)
                department.ManagerName = request.ManagerName.Trim();

            if (request.WorkGroup != null)
                department.WorkGroup = request.WorkGroup.Trim();

            if (request.ImageUrl != null)
                department.ImageUrl = request.ImageUrl.Trim();

            if (request.Description != null)
                department.Description = request.Description.Trim();

            if (!string.IsNullOrWhiteSpace(request.Status))
                department.Status = NormalizeStatus(request.Status, department.Status);

            if (request.SortOrder.HasValue)
                department.SortOrder = request.SortOrder.Value;

            department.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateDepartment",
                "Department",
                department.Id.ToString(),
                $"Updated department {department.Name}");

            return await GetAsync(department.Id) ?? throw new KeyNotFoundException("Không tìm thấy phòng ban");
        }

        public async Task DeleteAsync(int id)
        {
            var department = await _context.Departments.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy phòng ban");

            if (await _context.Users.AnyAsync(x => x.DepartmentId == id))
                throw new InvalidOperationException("Phòng ban đang có nhân sự, vui lòng chuyển nhân sự sang phòng ban khác trước khi xóa");

            _context.Departments.Remove(department);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "DeleteDepartment",
                "Department",
                department.Id.ToString(),
                $"Deleted department {department.Name}");
        }

        private static string NormalizeStatus(string? status, string fallback)
        {
            var normalized = string.IsNullOrWhiteSpace(status) ? fallback : status.Trim().ToUpper();
            return normalized == "ACTIVE" ? "ACTIVE" : "INACTIVE";
        }
    }
}