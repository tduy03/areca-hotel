using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class RoomPriceService : IRoomPriceService
    {
        private static readonly string[] ValidPriceTypes = { "DEFAULT", "WEEKEND", "HOLIDAY", "SPECIAL", "AGENCY", "OTA", "WALKIN", "WEBSITE", "PUBLISHED", "CORP" };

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

        public async Task<RoomPriceCalendarResponse> GetCalendarAsync(DateTime fromDate, DateTime toDate, string? priceType = null)
        {
            var from = DateTime.SpecifyKind(fromDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(toDate.Date, DateTimeKind.Utc);

            if (to < from)
                (from, to) = (to, from);

            var priceTypeFilter = string.IsNullOrWhiteSpace(priceType) ? null : priceType.Trim().ToUpper();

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

            // Đếm số phòng theo hạng phòng để hiển thị "Tên hạng · N phòng" trên calendar
            var roomCounts = await _context.Rooms
                .GroupBy(r => r.RoomTypeId)
                .Select(g => new { RoomTypeId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RoomTypeId, x => x.Count);

            foreach (var roomType in roomTypes)
            {
                roomType.RoomCount = roomCounts.TryGetValue(roomType.Id, out var count) ? count : 0;
            }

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
                        .Where(x => priceTypeFilter == null || x.PriceType == priceTypeFilter)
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

        /// <summary>
        /// Tồn kho theo ngày cho màn hình Quỹ phòng - Giá phòng.
        /// TotalRooms = tổng số phòng vật lý của hạng.
        /// Đã bán = số phòng có booking chiếm đêm đó (PENDING/CONFIRMED/CHECKED_IN, CheckIn <= date < CheckOut).
        /// Phòng hỏng = số phòng vật lý đang MAINTENANCE.
        /// Đóng bán = ClosedCount đã lưu trong RoomInventoryDays.
        /// Còn trống = Total - Đã bán - Hỏng - Đóng (tối thiểu 0).
        /// Công suất = Đã bán / Total (Total = 0 thì 0%).
        /// </summary>
        public async Task<RoomInventoryResponse> GetInventoryAsync(DateTime fromDate, DateTime toDate)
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
                    Name = x.Name
                })
                .ToListAsync();

            var rooms = await _context.Rooms
                .AsNoTracking()
                .ToListAsync();

            var roomsByType = rooms
                .GroupBy(r => r.RoomTypeId)
                .ToDictionary(g => g.Key, g => g.ToList());

            var roomTypeByRoomId = rooms.ToDictionary(r => r.Id, r => r.RoomTypeId);

            // Booking chiếm đêm: CheckIn <= date < CheckOut (trả phòng buổi sáng nên đêm cuối đã trống).
            var activeBookings = await _context.Bookings
                .AsNoTracking()
                .Where(b => (b.Status == "PENDING" || b.Status == "CONFIRMED" || b.Status == "CHECKED_IN")
                    && b.CheckInDate.Date <= to && b.CheckOutDate.Date > from)
                .Include(b => b.BookingRooms)
                .ToListAsync();

            var savedDays = await _context.RoomInventoryDays
                .AsNoTracking()
                .Where(x => x.Date.Date >= from && x.Date.Date <= to)
                .ToListAsync();

            var savedByKey = savedDays
                .GroupBy(x => new { x.RoomTypeId, Day = x.Date.Date })
                .ToDictionary(g => g.Key, g => g.First());

            var days = new List<RoomInventoryDayResponse>();

            foreach (var roomType in roomTypes)
            {
                roomsByType.TryGetValue(roomType.Id, out var typeRooms);
                typeRooms ??= new List<Room>();

                var total = typeRooms.Count;
                var maintenance = typeRooms.Count(r => r.Status == "MAINTENANCE");
                var extraBeds = 0;

                for (var date = from; date <= to; date = date.AddDays(1))
                {
                    // Đã bán: đơn xếp phòng đếm phòng thực tế thuộc hạng; đơn chưa xếp đếm RoomCount của hạng.
                    var sold = 0;
                    foreach (var b in activeBookings)
                    {
                        if (b.CheckInDate.Date > date || b.CheckOutDate.Date <= date)
                            continue;
                        if (b.BookingRooms.Count > 0)
                        {
                            foreach (var br in b.BookingRooms)
                            {
                                if (roomTypeByRoomId.TryGetValue(br.RoomId, out var t) && t == roomType.Id)
                                    sold++;
                            }
                        }
                        else if (b.RoomTypeId == roomType.Id)
                        {
                            sold += b.RoomCount > 0 ? b.RoomCount : 1;
                        }
                    }

                    savedByKey.TryGetValue(new { RoomTypeId = roomType.Id, Day = date.Date }, out var saved);

                    var held = saved?.HeldCount ?? 0;
                    var outOfOrder = saved?.OutOfOrderCount ?? maintenance;
                    var closed = saved?.ClosedCount ?? 0;
                    extraBeds = saved?.ExtraBedCount ?? 0;

                    var available = Math.Max(0, total - sold - outOfOrder - closed);
                    var occupancy = total > 0 ? Math.Round((decimal)sold * 100m / total, 1) : 0m;

                    days.Add(new RoomInventoryDayResponse
                    {
                        Date = date,
                        RoomTypeId = roomType.Id,
                        RoomTypeName = roomType.Name,
                        TotalRooms = total,
                        SoldCount = sold,
                        HeldCount = held,
                        OutOfOrderCount = outOfOrder,
                        ClosedCount = closed,
                        AvailableCount = available,
                        OccupancyRate = occupancy,
                        ExtraBedCount = extraBeds
                    });
                }

                roomType.RoomCount = total;
            }

            return new RoomInventoryResponse
            {
                RoomTypes = roomTypes,
                Days = days
            };
        }

        public async Task<int> UpdateInventoryAsync(UpdateRoomInventoryRequest request)
        {
            var items = (request?.Items ?? new List<RoomInventoryCloseItem>())
                .Where(x => x.RoomTypeId > 0)
                .GroupBy(x => new { x.RoomTypeId, Day = x.Date.Date })
                .Select(g => new { g.Key.RoomTypeId, g.Key.Day, ClosedCount = g.Last().ClosedCount })
                .ToList();

            if (items.Count == 0)
                return 0;

            var roomTypeIds = items.Select(x => x.RoomTypeId).Distinct().ToList();
            var minDay = items.Min(x => x.Day);
            var maxDay = items.Max(x => x.Day);

            var totals = await _context.Rooms
                .Where(r => roomTypeIds.Contains(r.RoomTypeId))
                .GroupBy(r => r.RoomTypeId)
                .Select(g => new { RoomTypeId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RoomTypeId, x => x.Count);

            var existing = await _context.RoomInventoryDays
                .Where(x => roomTypeIds.Contains(x.RoomTypeId) && x.Date.Date >= minDay && x.Date.Date <= maxDay)
                .ToListAsync();

            var now = DateTime.UtcNow;
            var saved = 0;

            foreach (var item in items)
            {
                totals.TryGetValue(item.RoomTypeId, out var total);
                var closed = Math.Max(0, item.ClosedCount);
                if (total > 0)
                    closed = Math.Min(closed, total);

                var row = existing.FirstOrDefault(x => x.RoomTypeId == item.RoomTypeId && x.Date.Date == item.Day);
                if (row == null)
                {
                    row = new RoomInventoryDay
                    {
                        RoomTypeId = item.RoomTypeId,
                        Date = DateTime.SpecifyKind(item.Day, DateTimeKind.Utc),
                        ClosedCount = closed,
                        CreatedAt = now
                    };
                    _context.RoomInventoryDays.Add(row);
                }
                else
                {
                    row.ClosedCount = closed;
                    row.UpdatedAt = now;
                }
                saved++;
            }

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateRoomInventory",
                "RoomInventory",
                null,
                $"Saved close/open sale for {saved} room-type days");

            return saved;
        }

        public async Task<int> BulkCloseInventoryAsync(BulkRoomInventoryCloseRequest request)
        {
            var from = DateTime.SpecifyKind(request.FromDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(request.ToDate.Date, DateTimeKind.Utc);

            if (to < from)
                (from, to) = (to, from);

            var typeQuery = _context.RoomTypes.AsNoTracking().Where(x => x.Status == "ACTIVE");
            if (request.RoomTypeId.HasValue && request.RoomTypeId.Value > 0)
                typeQuery = typeQuery.Where(x => x.Id == request.RoomTypeId.Value);

            var typeIds = await typeQuery.Select(x => x.Id).ToListAsync();
            if (typeIds.Count == 0)
                return 0;

            var totals = await _context.Rooms
                .Where(r => typeIds.Contains(r.RoomTypeId))
                .GroupBy(r => r.RoomTypeId)
                .Select(g => new { RoomTypeId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RoomTypeId, x => x.Count);

            var existing = await _context.RoomInventoryDays
                .Where(x => typeIds.Contains(x.RoomTypeId) && x.Date.Date >= from && x.Date.Date <= to)
                .ToListAsync();

            var now = DateTime.UtcNow;
            var saved = 0;

            for (var date = from; date <= to; date = date.AddDays(1))
            {
                foreach (var typeId in typeIds)
                {
                    totals.TryGetValue(typeId, out var total);
                    var closed = request.CloseAll ? total : 0;

                    var row = existing.FirstOrDefault(x => x.RoomTypeId == typeId && x.Date.Date == date.Date);
                    if (row == null)
                    {
                        row = new RoomInventoryDay
                        {
                            RoomTypeId = typeId,
                            Date = DateTime.SpecifyKind(date.Date, DateTimeKind.Utc),
                            ClosedCount = closed,
                            CreatedAt = now
                        };
                        _context.RoomInventoryDays.Add(row);
                    }
                    else
                    {
                        row.ClosedCount = closed;
                        row.UpdatedAt = now;
                    }
                    saved++;
                }
            }

            await _context.SaveChangesAsync();

            return saved;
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