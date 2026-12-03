using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.Service
{
    public class PublicRoomTypeService : IPublicRoomTypeService
    {
        private readonly AppDbContext _context;

        public PublicRoomTypeService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<PublicRoomTypeResponse>> GetAllAsync(PublicRoomTypeFilterRequest? filter = null)
        {
            filter ??= new PublicRoomTypeFilterRequest();

            var today = DateTime.UtcNow.Date;
            var fromDate = filter.FromDate.HasValue
                ? DateTime.SpecifyKind(filter.FromDate.Value.Date, DateTimeKind.Utc)
                : (DateTime?)null;
            var toDate = filter.ToDate.HasValue
                ? DateTime.SpecifyKind(filter.ToDate.Value.Date, DateTimeKind.Utc)
                : (DateTime?)null;

            if (fromDate.HasValue && toDate.HasValue && fromDate.Value >= toDate.Value)
            {
                return new PagedResult<PublicRoomTypeResponse>(
                    new List<PublicRoomTypeResponse>(), 0, filter.PageNumber, filter.PageSize);
            }

            var activeRoomTypes = _context.RoomTypes.AsNoTracking().Where(x => x.Status == "ACTIVE");

            if (!string.IsNullOrWhiteSpace(filter.Keyword))
            {
                var keyword = filter.Keyword.Trim().ToLower();
                activeRoomTypes = activeRoomTypes.Where(x =>
                    x.Code.ToLower().Contains(keyword) ||
                    x.Name.ToLower().Contains(keyword));
            }

            if (filter.Adults.HasValue && filter.Adults.Value > 0)
            {
                var adults = filter.Adults.Value;
                activeRoomTypes = activeRoomTypes.Where(x => x.MaxAdults >= adults);
            }

            if (filter.Children.HasValue && filter.Children.Value > 0)
            {
                var children = filter.Children.Value;
                activeRoomTypes = activeRoomTypes.Where(x => x.MaxChildren >= children);
            }

            if (filter.MinAdults.HasValue && filter.MinAdults.Value > 0)
            {
                var minAdults = filter.MinAdults.Value;
                activeRoomTypes = activeRoomTypes.Where(x => x.MaxAdults >= minAdults);
            }

            var candidateIds = await activeRoomTypes
                .Select(x => x.Id)
                .ToListAsync();

            if (candidateIds.Count == 0)
            {
                return new PagedResult<PublicRoomTypeResponse>(
                    new List<PublicRoomTypeResponse>(), 0, filter.PageNumber, filter.PageSize);
            }

            var hasDateRange = fromDate.HasValue && toDate.HasValue;

            var freeRoomCounts = hasDateRange
                ? await GetFreeRoomCountsAsync(candidateIds, fromDate, toDate)
                : await GetAvailableRoomCountsAsync(candidateIds);

            if (hasDateRange && freeRoomCounts.Count == 0)
            {
                return new PagedResult<PublicRoomTypeResponse>(
                    new List<PublicRoomTypeResponse>(), 0, filter.PageNumber, filter.PageSize);
            }

            var items = await _context.RoomTypes
                .AsNoTracking()
                .Where(x => candidateIds.Contains(x.Id))
                .Select(x => new PublicRoomTypeResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Description = x.Description,
                    Area = x.Area,
                    Bedrooms = x.Bedrooms,
                    Bathrooms = x.Bathrooms,
                    Beds = x.Beds,
                    BedType = x.BedType,
                    MaxAdults = x.MaxAdults,
                    MaxChildren = x.MaxChildren,
                    ExtraBeds = x.ExtraBeds,
                    Status = x.Status,
                    VR360Url = x.VR360Url,
                    RoomCount = x.Rooms.Count,
                    MinPrice = x.RoomPrices
                        .Where(p => p.Status == "ACTIVE" && p.EndDate >= today)
                        .OrderBy(p => p.Price)
                        .Select(p => (decimal?)p.Price)
                        .FirstOrDefault(),
                    PrimaryImage = x.RoomImages
                        .OrderByDescending(im => im.IsPrimary)
                        .ThenBy(im => im.SortOrder)
                        .Select(im => im.ImageUrl)
                        .FirstOrDefault(),
                    Images = x.RoomImages
                        .OrderBy(im => im.SortOrder)
                        .Select(im => new RoomImageResponse
                        {
                            Id = im.Id,
                            RoomTypeId = im.RoomTypeId,
                            ImageUrl = im.ImageUrl,
                            ThumbnailUrl = im.ThumbnailUrl,
                            IsPrimary = im.IsPrimary,
                            SortOrder = im.SortOrder
                        })
                        .ToList(),
                    Amenities = x.RoomTypeAmenities
                        .Select(ta => new AmenityResponse
                        {
                            Id = ta.Amenity.Id,
                            Code = ta.Amenity.Code,
                            Name = ta.Amenity.Name,
                            Icon = ta.Amenity.Icon,
                            Description = ta.Amenity.Description,
                            Status = ta.Amenity.Status,
                            SortOrder = ta.Amenity.SortOrder
                        })
                        .OrderBy(a => a.SortOrder)
                        .ToList()
                })
                .ToListAsync();

            foreach (var item in items)
            {
                item.FreeRooms = freeRoomCounts.TryGetValue(item.Id, out var roomCount) ? roomCount : 0;
            }

            items = items.Where(x => !hasDateRange || x.FreeRooms > 0).ToList();

            items = (filter.SortBy?.Trim().ToLower()) switch
            {
                "price_asc" => items.OrderBy(x => x.MinPrice ?? decimal.MaxValue).ThenBy(x => x.Name).ToList(),
                "price_desc" => items.OrderByDescending(x => x.MinPrice ?? decimal.MinValue).ThenBy(x => x.Name).ToList(),
                "area_desc" => items.OrderByDescending(x => x.Area ?? 0).ThenBy(x => x.Name).ToList(),
                "name" => items.OrderBy(x => x.Name).ToList(),
                _ => items.OrderBy(x => x.Id).ToList()
            };

            var totalCount = items.Count;
            var pagedItems = items
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToList();

            return new PagedResult<PublicRoomTypeResponse>(pagedItems, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<PublicRoomTypeDetailResponse?> GetBySlugOrIdAsync(
            string slugOrId,
            PublicRoomTypeDetailRequest? filter = null)
        {
            if (string.IsNullOrWhiteSpace(slugOrId))
                return null;

            filter ??= new PublicRoomTypeDetailRequest();

            var key = NormalizeKey(slugOrId);
            if (string.IsNullOrEmpty(key))
                return null;

            var candidates = await _context.RoomTypes
                .AsNoTracking()
                .Where(x => x.Status == "ACTIVE")
                .Select(x => new { x.Id, x.Code, x.Name })
                .ToListAsync();

            var matched = candidates.FirstOrDefault(x => NormalizeKey(x.Code) == key)
                ?? candidates.FirstOrDefault(x => NormalizeKey(x.Name) == key);

            if (matched == null && int.TryParse(slugOrId, out var numericId))
            {
                matched = candidates.FirstOrDefault(x => x.Id == numericId);
            }

            if (matched == null)
                return null;

            var entity = await _context.RoomTypes
                .AsNoTracking()
                .Include(x => x.Rooms)
                .Include(x => x.RoomImages)
                .Include(x => x.RoomTypeAmenities)
                    .ThenInclude(ta => ta.Amenity)
                .Include(x => x.RoomPrices)
                .FirstOrDefaultAsync(x => x.Id == matched.Id);

            if (entity == null)
                return null;

            var fromDate = filter.FromDate.HasValue
                ? DateTime.SpecifyKind(filter.FromDate.Value.Date, DateTimeKind.Utc)
                : (DateTime?)null;
            var toDate = filter.ToDate.HasValue
                ? DateTime.SpecifyKind(filter.ToDate.Value.Date, DateTimeKind.Utc)
                : (DateTime?)null;

            var hasDateRange = fromDate.HasValue && toDate.HasValue && fromDate.Value < toDate.Value;
            var roomTypeIds = new List<int> { entity.Id };

            int freeRooms;
            if (hasDateRange)
            {
                var counts = await GetFreeRoomCountsAsync(roomTypeIds, fromDate, toDate);
                freeRooms = counts.TryGetValue(entity.Id, out var free) ? free : 0;
            }
            else
            {
                var counts = await GetAvailableRoomCountsAsync(roomTypeIds);
                freeRooms = counts.TryGetValue(entity.Id, out var available) ? available : 0;
            }

            var today = DateTime.UtcNow.Date;
            var activePrices = entity.RoomPrices
                .Where(p => p.Status == "ACTIVE" && p.EndDate >= today)
                .ToList();

            return new PublicRoomTypeDetailResponse
            {
                Id = entity.Id,
                Code = entity.Code,
                Name = entity.Name,
                Description = entity.Description,
                Area = entity.Area,
                Bedrooms = entity.Bedrooms,
                Bathrooms = entity.Bathrooms,
                Beds = entity.Beds,
                BedType = entity.BedType,
                MaxAdults = entity.MaxAdults,
                MaxChildren = entity.MaxChildren,
                ExtraBeds = entity.ExtraBeds,
                Status = entity.Status,
                VR360Url = entity.VR360Url,
                RoomCount = entity.Rooms.Count,
                FreeRooms = freeRooms,
                MinPrice = activePrices
                    .OrderBy(p => p.Price)
                    .Select(p => (decimal?)p.Price)
                    .FirstOrDefault(),
                PrimaryImage = entity.RoomImages
                    .OrderByDescending(im => im.IsPrimary)
                    .ThenBy(im => im.SortOrder)
                    .Select(im => im.ImageUrl)
                    .FirstOrDefault(),
                Images = entity.RoomImages
                    .OrderByDescending(im => im.IsPrimary)
                    .ThenBy(im => im.SortOrder)
                    .Select(im => new RoomImageResponse
                    {
                        Id = im.Id,
                        RoomTypeId = im.RoomTypeId,
                        ImageUrl = im.ImageUrl,
                        ThumbnailUrl = im.ThumbnailUrl,
                        IsPrimary = im.IsPrimary,
                        SortOrder = im.SortOrder
                    })
                    .ToList(),
                Amenities = entity.RoomTypeAmenities
                    .Where(ta => ta.Amenity != null && ta.Amenity.Status == "ACTIVE")
                    .Select(ta => new AmenityResponse
                    {
                        Id = ta.Amenity.Id,
                        Code = ta.Amenity.Code,
                        Name = ta.Amenity.Name,
                        Icon = ta.Amenity.Icon,
                        Description = ta.Amenity.Description,
                        Status = ta.Amenity.Status,
                        SortOrder = ta.Amenity.SortOrder
                    })
                    .OrderBy(a => a.SortOrder)
                    .ToList(),
                Prices = activePrices
                    .OrderBy(p => p.Priority)
                    .ThenBy(p => p.StartDate)
                    .Select(p => new PublicRoomPriceResponse
                    {
                        Id = p.Id,
                        Name = p.Name,
                        StartDate = p.StartDate,
                        EndDate = p.EndDate,
                        Price = p.Price,
                        PriceType = p.PriceType
                    })
                    .ToList()
            };
        }

        /// <summary>Chuẩn hoá slug: bỏ khoảng trắng và ký tự đặc biệt (SUPERIOR / superior_room -> superiorroom)</summary>
        private static string NormalizeKey(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return string.Empty;

            var chars = value.Trim().ToLowerInvariant().Where(char.IsLetterOrDigit).ToArray();
            return new string(chars);
        }

        private async Task<Dictionary<int, int>> GetFreeRoomCountsAsync(
            List<int> roomTypeIds,
            DateTime? fromDate,
            DateTime? toDate)
        {
            var rooms = await _context.Rooms
                .AsNoTracking()
                .Where(r => r.Status == "AVAILABLE" && roomTypeIds.Contains(r.RoomTypeId))
                .Select(r => new { r.Id, r.RoomTypeId })
                .ToListAsync();

            var occupiedIds = new HashSet<int>();
            if (fromDate.HasValue && toDate.HasValue)
            {
                occupiedIds = (await _context.BookingRooms
                    .AsNoTracking()
                    .Where(br =>
                        br.Room != null &&
                        br.Booking != null &&
                        br.Booking.Status != "CANCELLED" &&
                        br.Booking.CheckInDate < toDate.Value &&
                        br.Booking.CheckOutDate > fromDate.Value)
                    .Select(br => br.RoomId)
                    .Distinct()
                    .ToListAsync())
                    .ToHashSet();
            }

            return rooms
                .Where(r => !occupiedIds.Contains(r.Id))
                .GroupBy(r => r.RoomTypeId)
                .ToDictionary(g => g.Key, g => g.Count());
        }

        private async Task<Dictionary<int, int>> GetAvailableRoomCountsAsync(List<int> roomTypeIds)
        {
            return await _context.Rooms
                .AsNoTracking()
                .Where(r => r.Status == "AVAILABLE" && roomTypeIds.Contains(r.RoomTypeId))
                .GroupBy(r => r.RoomTypeId)
                .Select(g => new { RoomTypeId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RoomTypeId, x => x.Count);
        }
    }
}
