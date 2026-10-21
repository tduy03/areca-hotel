using Microsoft.EntityFrameworkCore;
using VDCD.Business.IService;
using VDCD.DataAccess;
using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;
using VDCD.Entities.Entities;

namespace VDCD.Business.Service
{
    public class RoomPriceService : IRoomPriceService
    {
        private static readonly string[] ValidPriceTypes = { "DEFAULT", "WEEKEND", "HOLIDAY", "SPECIAL" };

        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public RoomPriceService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<PagedResult<RoomPriceResponse>> GetAllAsync(RoomPriceFilterRequest? filter = null)
        {
            filter ??= new RoomPriceFilterRequest();

            var query = _context.RoomPrices.AsNoTracking().AsQueryable();

            if (filter.RoomTypeId.HasValue)
                query = query.Where(x => x.RoomTypeId == filter.RoomTypeId.Value);

            if (filter.FromDate.HasValue)
            {
                var from = filter.FromDate.Value.Date;
                query = query.Where(x => x.EndDate >= from);
            }

            if (filter.ToDate.HasValue)
            {
                var to = filter.ToDate.Value.Date;
                query = query.Where(x => x.StartDate <= to);
            }

            if (!string.IsNullOrWhiteSpace(filter.PriceType))
                query = query.Where(x => x.PriceType == filter.PriceType.Trim().ToUpper());

            if (!string.IsNullOrWhiteSpace(filter.Status))
                query = query.Where(x => x.Status == filter.Status.Trim().ToUpper());

            var totalCount = await query.CountAsync();

            query = (filter.SortBy?.ToLower()) switch
            {
                "price" => filter.IsDescending ? query.OrderByDescending(x => x.Price) : query.OrderBy(x => x.Price),
                "startdate" => filter.IsDescending ? query.OrderByDescending(x => x.StartDate) : query.OrderBy(x => x.StartDate),
                "pricetype" => filter.IsDescending ? query.OrderByDescending(x => x.PriceType) : query.OrderBy(x => x.PriceType),
                "id" => filter.IsDescending ? query.OrderByDescending(x => x.Id) : query.OrderBy(x => x.Id),
                _ => filter.IsDescending ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
            };

            var skip = (filter.PageNumber - 1) * filter.PageSize;

            var items = await query
                .Skip(skip)
                .Take(filter.PageSize)
                .Select(x => new RoomPriceResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomTypeName = x.RoomType != null ? x.RoomType.Name : null,
                    Name = x.Name,
                    StartDate = x.StartDate,
                    EndDate = x.EndDate,
                    Price = x.Price,
                    PriceType = x.PriceType,
                    Priority = x.Priority,
                    Status = x.Status,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();

            return new PagedResult<RoomPriceResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<RoomPriceResponse?> GetAsync(int id)
        {
            return await _context.RoomPrices
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new RoomPriceResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomTypeName = x.RoomType != null ? x.RoomType.Name : null,
                    Name = x.Name,
                    StartDate = x.StartDate,
                    EndDate = x.EndDate,
                    Price = x.Price,
                    PriceType = x.PriceType,
                    Priority = x.Priority,
                    Status = x.Status,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }

        public async Task<List<RoomPriceResponse>> GetListByRangeAsync(DateTime fromDate, DateTime toDate, int? roomTypeId = null)
        {
            var from = DateTime.SpecifyKind(fromDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(toDate.Date, DateTimeKind.Utc);

            var query = _context.RoomPrices
                .AsNoTracking()
                .Where(x => x.EndDate >= from && x.StartDate <= to);

            if (roomTypeId.HasValue)
                query = query.Where(x => x.RoomTypeId == roomTypeId.Value);

            return await query
                .OrderBy(x => x.StartDate)
                .Select(x => new RoomPriceResponse
                {
                    Id = x.Id,
                    RoomTypeId = x.RoomTypeId,
                    RoomTypeName = x.RoomType != null ? x.RoomType.Name : null,
                    Name = x.Name,
                    StartDate = x.StartDate,
                    EndDate = x.EndDate,
                    Price = x.Price,
                    PriceType = x.PriceType,
                    Priority = x.Priority,
                    Status = x.Status,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();
        }

        public async Task<RoomPriceResponse> CreateAsync(RoomPriceCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            ValidateDates(request.StartDate, request.EndDate);

            var roomTypeExists = await _context.RoomTypes.AnyAsync(x => x.Id == request.RoomTypeId);
            if (!roomTypeExists)
                throw new ArgumentException("Loại phòng không tồn tại");

            var priceType = NormalizePriceType(request.PriceType);

            var roomPrice = new RoomPrice
            {
                RoomTypeId = request.RoomTypeId,
                Name = string.IsNullOrWhiteSpace(request.Name) ? "Bảng giá mặc định" : request.Name.Trim(),
                StartDate = request.StartDate.Date,
                EndDate = request.EndDate.Date,
                Price = request.Price,
                PriceType = priceType,
                Priority = request.Priority,
                Status = NormalizeStatus(request.Status, "ACTIVE"),
                CreatedAt = DateTime.UtcNow
            };

            _context.RoomPrices.Add(roomPrice);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateRoomPrice",
                "RoomPrice",
                roomPrice.Id.ToString(),
                $"Created price {roomPrice.Name} ({roomPrice.Price} VND)");

            return await GetAsync(roomPrice.Id) ?? throw new InvalidOperationException("Tạo bảng giá thất bại");
        }

        public async Task<RoomPriceResponse> UpdateAsync(int id, RoomPriceUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var roomPrice = await _context.RoomPrices.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy bảng giá");

            if (request.RoomTypeId.HasValue)
            {
                var roomTypeExists = await _context.RoomTypes.AnyAsync(x => x.Id == request.RoomTypeId.Value);
                if (!roomTypeExists)
                    throw new ArgumentException("Loại phòng không tồn tại");
                roomPrice.RoomTypeId = request.RoomTypeId.Value;
            }

            if (!string.IsNullOrWhiteSpace(request.Name))
                roomPrice.Name = request.Name.Trim();

            var start = request.StartDate.HasValue ? request.StartDate.Value.Date : roomPrice.StartDate.Date;
            var end = request.EndDate.HasValue ? request.EndDate.Value.Date : roomPrice.EndDate.Date;
            if (request.StartDate.HasValue || request.EndDate.HasValue)
                ValidateDates(start, end);

            if (request.StartDate.HasValue) roomPrice.StartDate = start;
            if (request.EndDate.HasValue) roomPrice.EndDate = end;

            if (request.Price.HasValue)
                roomPrice.Price = request.Price.Value;

            if (!string.IsNullOrWhiteSpace(request.PriceType))
                roomPrice.PriceType = NormalizePriceType(request.PriceType);

            if (request.Priority.HasValue)
                roomPrice.Priority = request.Priority.Value;

            if (!string.IsNullOrWhiteSpace(request.Status))
                roomPrice.Status = NormalizeStatus(request.Status, roomPrice.Status);

            roomPrice.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateRoomPrice",
                "RoomPrice",
                roomPrice.Id.ToString(),
                $"Updated price {roomPrice.Name} ({roomPrice.Price} VND)");

            return await GetAsync(roomPrice.Id) ?? throw new KeyNotFoundException("Không tìm thấy bảng giá");
        }

        public async Task DeleteAsync(int id)
        {
            var roomPrice = await _context.RoomPrices.FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy bảng giá");

            _context.RoomPrices.Remove(roomPrice);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "DeleteRoomPrice",
                "RoomPrice",
                id.ToString(),
                $"Deleted price {roomPrice.Name}");
        }

        public async Task<int> UpdateRangeAsync(UpdateRoomPricesRangeRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            ValidateDates(request.StartDate, request.EndDate);

            var roomType = await _context.RoomTypes.FirstOrDefaultAsync(x => x.Id == request.RoomTypeId)
                ?? throw new ArgumentException("Loại phòng không tồn tại");

            var from = request.StartDate.Date;
            var to = request.EndDate.Date;
            var priceType = NormalizePriceType(request.PriceType);
            var status = "ACTIVE";
            var name = string.IsNullOrWhiteSpace(request.Name) ? $"{roomType.Name} - Giá theo ngày" : request.Name.Trim();

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var existing = await _context.RoomPrices
                    .Where(x => x.RoomTypeId == request.RoomTypeId &&
                                x.EndDate >= from &&
                                x.StartDate <= to)
                    .ToListAsync();

                var coveredDates = existing
                    .Where(x => x.StartDate <= x.EndDate)
                    .SelectMany(x => Enumerable.Range(0, (int)(x.EndDate - x.StartDate).TotalDays + 1)
                        .Select(d => x.StartDate.AddDays(d).Date))
                    .ToHashSet();

                if (request.OverrideExisting)
                {
                    _context.RoomPrices.RemoveRange(existing);
                    coveredDates.Clear();
                }

                var created = 0;
                var now = DateTime.UtcNow;

                for (var date = from; date <= to; date = date.AddDays(1))
                {
                    if (coveredDates.Contains(date))
                        continue;

                    _context.RoomPrices.Add(new RoomPrice
                    {
                        RoomTypeId = request.RoomTypeId,
                        Name = $"{name} - {date:dd/MM/yyyy}",
                        StartDate = date,
                        EndDate = date,
                        Price = request.Price,
                        PriceType = priceType,
                        Priority = request.Priority,
                        Status = status,
                        CreatedAt = now
                    });
                    created++;
                }

                await _context.SaveChangesAsync();

                await _activityLogService.LogAsync(
                    null,
                    "UpdateRoomPricesRange",
                    "RoomPrice",
                    request.RoomTypeId.ToString(),
                    $"Updated price range {from:dd/MM/yyyy} - {to:dd/MM/yyyy} for {roomType.Name}: {created} day(s) created");

                await transaction.CommitAsync();

                return created;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<RoomPriceCalendarResponse> GetCalendarAsync(DateTime fromDate, DateTime toDate)
        {
            var from = DateTime.SpecifyKind(fromDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(toDate.Date, DateTimeKind.Utc);

            if (to < from)
                (from, to) = (to, from);

            var roomTypes = await _context.RoomTypes
                .AsNoTracking()
                .Where(x => x.Status == "ACTIVE")
                .OrderBy(x => x.Name)
                .Select(x => new RoomTypeSummary
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Area = x.Area,
                    Beds = x.Beds,
                    MaxAdults = x.MaxAdults,
                    Status = x.Status,
                    ImageUrl = x.RoomImages
                        .OrderByDescending(im => im.IsPrimary)
                        .ThenBy(im => im.SortOrder)
                        .Select(im => (string?)im.ImageUrl)
                        .FirstOrDefault()
                })
                .ToListAsync();

            var prices = await _context.RoomPrices
                .AsNoTracking()
                .Where(x => x.Status == "ACTIVE" && x.EndDate >= from && x.StartDate <= to)
                .ToListAsync();

            var cells = new List<RoomPriceCalendarCell>();

            foreach (var roomType in roomTypes)
            {
                for (var date = from; date <= to; date = date.AddDays(1))
                {
                    var datePrices = prices
                        .Where(x => x.RoomTypeId == roomType.Id && x.StartDate.Date <= date && x.EndDate.Date >= date)
                        .OrderByDescending(x => x.Priority)
                        .ThenByDescending(x => x.Id)
                        .Take(1)
                        .ToList();

                    var selected = datePrices.FirstOrDefault();

                    cells.Add(new RoomPriceCalendarCell
                    {
                        Date = date,
                        RoomTypeId = roomType.Id,
                        RoomTypeName = roomType.Name,
                        Price = selected?.Price,
                        PriceType = selected?.PriceType,
                        RoomPriceId = selected?.Id,
                        IsWeekend = date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday
                    });
                }
            }

            return new RoomPriceCalendarResponse
            {
                RoomTypes = roomTypes,
                Cells = cells
            };
        }

        private static void ValidateDates(DateTime startDate, DateTime endDate)
        {
            if (startDate.Date > endDate.Date)
                throw new InvalidOperationException("Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc");
        }

        private static string NormalizePriceType(string? priceType)
        {
            var normalized = string.IsNullOrWhiteSpace(priceType) ? "DEFAULT" : priceType.Trim().ToUpper();
            return ValidPriceTypes.Contains(normalized) ? normalized : "DEFAULT";
        }

        private static string NormalizeStatus(string? status, string fallback)
        {
            var normalized = string.IsNullOrWhiteSpace(status) ? fallback : status.Trim().ToUpper();
            return normalized == "ACTIVE" ? "ACTIVE" : "INACTIVE";
        }
    }
}