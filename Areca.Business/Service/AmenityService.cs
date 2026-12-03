using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class AmenityService : IAmenityService
    {
        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public AmenityService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<PagedResult<AmenityResponse>> GetAllAsync(AmenityFilterRequest? filter = null)
        {
            filter ??= new AmenityFilterRequest();

            var query = _context.Amenities.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Keyword))
            {
                var keyword = filter.Keyword.Trim().ToLower();
                query = query.Where(x =>
                    (x.Code != null && x.Code.ToLower().Contains(keyword)) ||
                    (x.Name != null && x.Name.ToLower().Contains(keyword)));
            }

            if (!string.IsNullOrWhiteSpace(filter.Status))
            {
                var status = filter.Status.Trim().ToUpper();
                query = query.Where(x => x.Status == status);
            }

            var totalCount = await query.CountAsync();

            query = (filter.SortBy?.ToLower()) switch
            {
                "code" => filter.IsDescending ? query.OrderByDescending(x => x.Code) : query.OrderBy(x => x.Code),
                "name" => filter.IsDescending ? query.OrderByDescending(x => x.Name) : query.OrderBy(x => x.Name),
                "sortorder" => filter.IsDescending ? query.OrderByDescending(x => x.SortOrder) : query.OrderBy(x => x.SortOrder),
                "status" => filter.IsDescending ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
                "id" => filter.IsDescending ? query.OrderByDescending(x => x.Id) : query.OrderBy(x => x.Id),
                _ => filter.IsDescending ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
            };

            var skip = (filter.PageNumber - 1) * filter.PageSize;

            var items = await query
                .Skip(skip)
                .Take(filter.PageSize)
                .Select(x => new AmenityResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Icon = x.Icon,
                    Description = x.Description,
                    Status = x.Status,
                    SortOrder = x.SortOrder,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();

            return new PagedResult<AmenityResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<AmenityResponse?> GetAsync(int id)
        {
            return await _context.Amenities
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new AmenityResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Icon = x.Icon,
                    Description = x.Description,
                    Status = x.Status,
                    SortOrder = x.SortOrder,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }

        public async Task<List<AmenityResponse>> GetOptionsAsync()
        {
            return await _context.Amenities
                .AsNoTracking()
                .Where(x => x.Status == "ACTIVE")
                .OrderBy(x => x.SortOrder)
                .ThenBy(x => x.Name)
                .Select(x => new AmenityResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Icon = x.Icon,
                    Description = x.Description,
                    Status = x.Status,
                    SortOrder = x.SortOrder
                })
                .ToListAsync();
        }

        public async Task<AmenityResponse> CreateAsync(AmenityCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var code = request.Code.Trim().ToUpper();
            if (await _context.Amenities.AnyAsync(x => x.Code == code))
                throw new InvalidOperationException("Mã tiện nghi đã tồn tại");

            var amenity = new Amenity
            {
                Code = code,
                Name = request.Name.Trim(),
                Icon = request.Icon?.Trim(),
                Description = request.Description?.Trim(),
                Status = NormalizeStatus(request.Status, "ACTIVE"),
                SortOrder = request.SortOrder,
                CreatedAt = DateTime.UtcNow
            };

            _context.Amenities.Add(amenity);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateAmenity",
                "Amenity",
                amenity.Id.ToString(),
                $"Created amenity {amenity.Name} (Code: {amenity.Code})");

            return await GetAsync(amenity.Id) ?? throw new InvalidOperationException("Tạo tiện nghi thất bại");
        }

        public async Task<AmenityResponse> UpdateAsync(int id, AmenityUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var amenity = await _context.Amenities.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy tiện nghi");

            if (!string.IsNullOrWhiteSpace(request.Code))
            {
                var code = request.Code.Trim().ToUpper();
                if (await _context.Amenities.AnyAsync(x => x.Id != id && x.Code == code))
                    throw new InvalidOperationException("Mã tiện nghi đã tồn tại");
                amenity.Code = code;
            }

            if (!string.IsNullOrWhiteSpace(request.Name))
                amenity.Name = request.Name.Trim();

            if (request.Icon != null)
                amenity.Icon = request.Icon.Trim();

            if (request.Description != null)
                amenity.Description = request.Description.Trim();

            if (!string.IsNullOrWhiteSpace(request.Status))
                amenity.Status = NormalizeStatus(request.Status, amenity.Status);

            if (request.SortOrder.HasValue)
                amenity.SortOrder = request.SortOrder.Value;

            amenity.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateAmenity",
                "Amenity",
                amenity.Id.ToString(),
                $"Updated amenity {amenity.Name}");

            return await GetAsync(amenity.Id) ?? throw new KeyNotFoundException("Không tìm thấy tiện nghi");
        }

        public async Task DeleteAsync(int id)
        {
            var amenity = await _context.Amenities.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy tiện nghi");

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var maps = await _context.RoomTypeAmenities.Where(x => x.AmenityId == id).ToListAsync();
                if (maps.Any()) _context.RoomTypeAmenities.RemoveRange(maps);

                _context.Amenities.Remove(amenity);
                await _context.SaveChangesAsync();

                await _activityLogService.LogAsync(
                    null,
                    "DeleteAmenity",
                    "Amenity",
                    amenity.Id.ToString(),
                    $"Deleted amenity {amenity.Name}");

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private static string NormalizeStatus(string? status, string fallback)
        {
            var normalized = string.IsNullOrWhiteSpace(status) ? fallback : status.Trim().ToUpper();
            return normalized == "ACTIVE" ? "ACTIVE" : "INACTIVE";
        }
    }
}