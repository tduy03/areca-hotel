using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class RoomService : IRoomService
    {
        private readonly static string[] ValidStatuses =
            { "AVAILABLE", "RESERVED", "OCCUPIED", "CLEANING", "MAINTENANCE", "OUT_OF_SERVICE" };

        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public RoomService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<PagedResult<RoomResponse>> GetAllAsync(RoomFilterRequest? filter = null)
        {
            filter ??= new RoomFilterRequest();

            var query = _context.Rooms.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Keyword))
            {
                var keyword = filter.Keyword.Trim().ToLower();
                query = query.Where(x =>
                    (x.RoomNumber != null && x.RoomNumber.ToLower().Contains(keyword)) ||
                    (x.RoomName != null && x.RoomName.ToLower().Contains(keyword)));
            }

            if (filter.RoomTypeId.HasValue)
            {
                query = query.Where(x => x.RoomTypeId == filter.RoomTypeId.Value);
            }

            if (!string.IsNullOrWhiteSpace(filter.Floor))
            {
                var floor = filter.Floor.Trim();
                query = query.Where(x => x.Floor != null && x.Floor.ToLower() == floor.ToLower());
            }

            if (!string.IsNullOrWhiteSpace(filter.Status))
            {
                var status = filter.Status.Trim().ToUpper();
                query = query.Where(x => x.Status == status);
            }

            var totalCount = await query.CountAsync();

            query = (filter.SortBy?.ToLower()) switch
            {
                "roomnumber" => filter.IsDescending ? query.OrderByDescending(x => x.RoomNumber) : query.OrderBy(x => x.RoomNumber),
                "floor" => filter.IsDescending ? query.OrderByDescending(x => x.Floor) : query.OrderBy(x => x.Floor),
                "status" => filter.IsDescending ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
                "roomtype" => filter.IsDescending ? query.OrderByDescending(x => x.RoomType!.Name) : query.OrderBy(x => x.RoomType!.Name),
                "id" => filter.IsDescending ? query.OrderByDescending(x => x.Id) : query.OrderBy(x => x.Id),
                _ => filter.IsDescending ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
            };

            var skip = (filter.PageNumber - 1) * filter.PageSize;

            var items = await query
                .Skip(skip)
                .Take(filter.PageSize)
                .Select(x => new RoomResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomNumber = x.RoomNumber,
                    RoomName = x.RoomName,
                    Floor = x.Floor,
                    Status = x.Status,
                    Note = x.Note,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt,
                    RoomType = x.RoomType == null ? null : new RoomTypeSummary
                    {
                        Id = x.RoomType.Id,
                        Code = x.RoomType.Code,
                        Name = x.RoomType.Name,
                        Area = x.RoomType.Area,
                        Bedrooms = x.RoomType.Bedrooms,
                        Bathrooms = x.RoomType.Bathrooms,
                        Beds = x.RoomType.Beds,
                        MaxAdults = x.RoomType.MaxAdults,
                        MaxChildren = x.RoomType.MaxChildren,
                        ExtraBeds = x.RoomType.ExtraBeds,
                        Status = x.RoomType.Status
                    }
                })
                .ToListAsync();

            await _activityLogService.LogAsync(
                null,
                "GetAllRooms",
                "Room",
                null,
                $"Fetched {items.Count} rooms (Page {filter.PageNumber}, Total {totalCount})");

            return new PagedResult<RoomResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<RoomResponse?> GetAsync(int id)
        {
            return await _context.Rooms
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new RoomResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomNumber = x.RoomNumber,
                    RoomName = x.RoomName,
                    Floor = x.Floor,
                    Status = x.Status,
                    Note = x.Note,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt,
                    RoomType = x.RoomType == null ? null : new RoomTypeSummary
                    {
                        Id = x.RoomType.Id,
                        Code = x.RoomType.Code,
                        Name = x.RoomType.Name,
                        Area = x.RoomType.Area,
                        Bedrooms = x.RoomType.Bedrooms,
                        Bathrooms = x.RoomType.Bathrooms,
                        Beds = x.RoomType.Beds,
                        MaxAdults = x.RoomType.MaxAdults,
                        MaxChildren = x.RoomType.MaxChildren,
                        ExtraBeds = x.RoomType.ExtraBeds,
                        Status = x.RoomType.Status
                    }
                })
                .FirstOrDefaultAsync();
        }

        public async Task<List<RoomResponse>> GetOptionsAsync()
        {
            return await _context.Rooms
                .AsNoTracking()
                .OrderBy(x => x.RoomNumber)
                .Select(x => new RoomResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomNumber = x.RoomNumber,
                    RoomName = x.RoomName,
                    Floor = x.Floor,
                    Status = x.Status
                })
                .ToListAsync();
        }

        public async Task<RoomResponse> CreateAsync(RoomCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var roomType = await _context.RoomTypes.AnyAsync(x => x.Id == request.RoomTypeId);
            if (!roomType)
                throw new ArgumentException("Loại phòng không tồn tại");

            var roomNumber = request.RoomNumber.Trim();

            if (await _context.Rooms.AnyAsync(x => x.RoomNumber == roomNumber))
                throw new InvalidOperationException($"Số phòng '{roomNumber}' đã tồn tại");

            var room = new Room
            {
                RoomTypeId = request.RoomTypeId,
                RoomNumber = roomNumber,
                RoomName = request.RoomName?.Trim(),
                Floor = request.Floor?.Trim(),
                Status = NormalizeStatus(request.Status, "AVAILABLE"),
                Note = request.Note?.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Rooms.Add(room);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateRoom",
                "Room",
                room.Id.ToString(),
                $"Created room {room.RoomNumber}");

            return await GetAsync(room.Id) ?? throw new InvalidOperationException("Tạo phòng thất bại");
        }

        public async Task<RoomResponse> UpdateAsync(int id, RoomUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var room = await _context.Rooms.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy phòng");

            if (request.RoomTypeId.HasValue)
            {
                var roomTypeExists = await _context.RoomTypes.AnyAsync(x => x.Id == request.RoomTypeId.Value);
                if (!roomTypeExists)
                    throw new ArgumentException("Loại phòng không tồn tại");
                room.RoomTypeId = request.RoomTypeId.Value;
            }

            if (!string.IsNullOrWhiteSpace(request.RoomNumber))
            {
                var roomNumber = request.RoomNumber.Trim();
                if (await _context.Rooms.AnyAsync(x => x.Id != id && x.RoomNumber == roomNumber))
                    throw new InvalidOperationException($"Số phòng '{roomNumber}' đã tồn tại");
                room.RoomNumber = roomNumber;
            }

            if (request.RoomName != null)
                room.RoomName = request.RoomName.Trim();

            if (request.Floor != null)
                room.Floor = request.Floor.Trim();

            if (!string.IsNullOrWhiteSpace(request.Status))
                room.Status = NormalizeStatus(request.Status, room.Status);

            if (request.Note != null)
                room.Note = request.Note.Trim();

            room.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateRoom",
                "Room",
                room.Id.ToString(),
                $"Updated room {room.RoomNumber}");

            return await GetAsync(room.Id) ?? throw new KeyNotFoundException("Không tìm thấy phòng");
        }

        public async Task DeleteAsync(int id)
        {
            var room = await _context.Rooms
                .Include(x => x.BookingRooms)
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy phòng");

            if (room.BookingRooms.Any())
                throw new InvalidOperationException(
                    "Không thể xóa phòng vì phòng đã được dùng trong booking. Hãy chuyển trạng thái sang MAINTENANCE hoặc OUT_OF_SERVICE.");

            _context.Rooms.Remove(room);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "DeleteRoom",
                "Room",
                room.Id.ToString(),
                $"Deleted room {room.RoomNumber}");
        }

        private static string NormalizeStatus(string? status, string fallback)
        {
            var normalized = string.IsNullOrWhiteSpace(status) ? fallback : status.Trim().ToUpper();
            return ValidStatuses.Contains(normalized) ? normalized : "AVAILABLE";
        }
    }
}