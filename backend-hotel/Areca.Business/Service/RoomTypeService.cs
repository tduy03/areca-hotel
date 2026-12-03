using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class RoomTypeService : IRoomTypeService
    {
        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public RoomTypeService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<PagedResult<RoomTypeResponse>> GetAllAsync(RoomTypeFilterRequest? filter = null)
        {
            filter ??= new RoomTypeFilterRequest();

            var query = _context.RoomTypes
                .AsNoTracking()
                .AsQueryable();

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

            if (filter.HasRooms == true)
            {
                query = query.Where(x => x.Rooms.Any());
            }

            var totalCount = await query.CountAsync();

            query = (filter.SortBy?.ToLower()) switch
            {
                "code" => filter.IsDescending ? query.OrderByDescending(x => x.Code) : query.OrderBy(x => x.Code),
                "name" => filter.IsDescending ? query.OrderByDescending(x => x.Name) : query.OrderBy(x => x.Name),
                "status" => filter.IsDescending ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
                "id" => filter.IsDescending ? query.OrderByDescending(x => x.Id) : query.OrderBy(x => x.Id),
                _ => filter.IsDescending ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
            };

            var skip = (filter.PageNumber - 1) * filter.PageSize;

            var items = await query
                .Skip(skip)
                .Take(filter.PageSize)
                .Select(x => new RoomTypeResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Area = x.Area,
                    Bedrooms = x.Bedrooms,
                    Bathrooms = x.Bathrooms,
                    Beds = x.Beds,
                    BedType = x.BedType,
                    MaxAdults = x.MaxAdults,
                    MaxChildren = x.MaxChildren,
                    ExtraBeds = x.ExtraBeds,
                    Description = x.Description,
                    Status = x.Status,
                    VR360Url = x.VR360Url,
                    ViewType = x.ViewType,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt,
                    RoomCount = x.Rooms.Count,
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

            await _activityLogService.LogAsync(
                null,
                "GetAllRoomTypes",
                "RoomType",
                null,
                $"Fetched {items.Count} room types (Page {filter.PageNumber}, Total {totalCount})");

            return new PagedResult<RoomTypeResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
        }

        public async Task<RoomTypeResponse?> GetAsync(int id)
        {
            return await _context.RoomTypes
                .AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new RoomTypeResponse
                {
                    Id = x.Id,
                    Code = x.Code,
                    Name = x.Name,
                    Area = x.Area,
                    Bedrooms = x.Bedrooms,
                    Bathrooms = x.Bathrooms,
                    Beds = x.Beds,
                    BedType = x.BedType,
                    MaxAdults = x.MaxAdults,
                    MaxChildren = x.MaxChildren,
                    ExtraBeds = x.ExtraBeds,
                    Description = x.Description,
                    Status = x.Status,
                    VR360Url = x.VR360Url,
                    ViewType = x.ViewType,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt,
                    RoomCount = x.Rooms.Count,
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
                .FirstOrDefaultAsync();
        }

        public async Task<List<RoomTypeSummary>> GetOptionsAsync()
        {
            return await _context.RoomTypes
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
                    BedType = x.BedType,
                    MaxAdults = x.MaxAdults,
                    Status = x.Status,
                    ImageUrl = x.RoomImages
                        .OrderByDescending(im => im.IsPrimary)
                        .ThenBy(im => im.SortOrder)
                        .Select(im => (string?)im.ImageUrl)
                        .FirstOrDefault()
                })
                .ToListAsync();
        }

        public async Task<RoomTypeResponse> CreateAsync(RoomTypeCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var code = request.Code.Trim().ToUpper();

            if (await _context.RoomTypes.AnyAsync(x => x.Code == code))
                throw new InvalidOperationException("MÃ£ loáº¡i phÃ²ng Ä‘Ã£ tá»“n táº¡i");

            var amenityIds = request.AmenityIds?.Distinct().ToList() ?? new List<int>();
            if (amenityIds.Count > 0)
            {
                var found = await _context.Amenities.CountAsync(x => amenityIds.Contains(x.Id));
                if (found != amenityIds.Count)
                    throw new ArgumentException("CÃ³ tiá»‡n nghi khÃ´ng há»£p lá»‡");
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var now = DateTime.UtcNow;

                var roomType = new RoomType
                {
                    Code = code,
                    Name = request.Name.Trim(),
                    Area = request.Area,
                    Bedrooms = request.Bedrooms,
                    Bathrooms = request.Bathrooms,
                    Beds = request.Beds,
                    BedType = request.BedType?.Trim(),
                    MaxAdults = request.MaxAdults,
                    MaxChildren = request.MaxChildren,
                    ExtraBeds = request.ExtraBeds,
                    Description = request.Description?.Trim(),
                    Status = NormalizeStatus(request.Status, "ACTIVE"),
                    VR360Url = request.VR360Url?.Trim(),
                    ViewType = string.IsNullOrWhiteSpace(request.ViewType) ? null : request.ViewType.Trim(),
                    CreatedAt = now
                };

                _context.RoomTypes.Add(roomType);
                await _context.SaveChangesAsync();

                await SaveImagesAsync(roomType.Id, request.Images);
                await SaveAmenitiesAsync(roomType.Id, amenityIds);

                if (request.Images is { Count: > 0 } || amenityIds.Count > 0)
                {
                    await _context.SaveChangesAsync();
                }

                await _activityLogService.LogAsync(
                    null,
                    "CreateRoomType",
                    "RoomType",
                    roomType.Id.ToString(),
                    $"Created room type {roomType.Name} (Code: {roomType.Code})");

                await transaction.CommitAsync();

                return await GetAsync(roomType.Id) ?? throw new InvalidOperationException("KhÃ´ng thá»ƒ táº¡o loáº¡i phÃ²ng");
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<RoomTypeResponse> UpdateAsync(int id, RoomTypeUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var roomType = await _context.RoomTypes
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("KhÃ´ng tÃ¬m tháº¥y loáº¡i phÃ²ng");

            if (!string.IsNullOrWhiteSpace(request.Code))
            {
                var code = request.Code.Trim().ToUpper();
                if (await _context.RoomTypes.AnyAsync(x => x.Id != id && x.Code == code))
                    throw new InvalidOperationException("MÃ£ loáº¡i phÃ²ng Ä‘Ã£ tá»“n táº¡i");
                roomType.Code = code;
            }

            if (!string.IsNullOrWhiteSpace(request.Name))
                roomType.Name = request.Name.Trim();

            if (request.Area.HasValue) roomType.Area = request.Area;
            if (request.Bedrooms.HasValue) roomType.Bedrooms = request.Bedrooms;
            if (request.Bathrooms.HasValue) roomType.Bathrooms = request.Bathrooms;
            if (request.Beds.HasValue) roomType.Beds = request.Beds;
            if (request.BedType != null) roomType.BedType = string.IsNullOrWhiteSpace(request.BedType) ? null : request.BedType.Trim();
            if (request.MaxAdults.HasValue) roomType.MaxAdults = request.MaxAdults;
            if (request.MaxChildren.HasValue) roomType.MaxChildren = request.MaxChildren;
            if (request.ExtraBeds.HasValue) roomType.ExtraBeds = request.ExtraBeds;

            if (request.Description != null)
                roomType.Description = request.Description.Trim();

            if (!string.IsNullOrWhiteSpace(request.Status))
                roomType.Status = NormalizeStatus(request.Status, roomType.Status);

            if (request.VR360Url != null)
                roomType.VR360Url = request.VR360Url.Trim();

            if (request.ViewType != null)
                roomType.ViewType = string.IsNullOrWhiteSpace(request.ViewType) ? null : request.ViewType.Trim();

            roomType.UpdatedAt = DateTime.UtcNow;

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                if (request.Images != null)
                {
                    var existing = await _context.RoomImages.Where(x => x.RoomTypeId == id).ToListAsync();
                    _context.RoomImages.RemoveRange(existing);
                    await SaveImagesAsync(id, request.Images);
                }

                if (request.AmenityIds != null)
                {
                    var amenityIds = request.AmenityIds.Distinct().ToList();
                    if (amenityIds.Count > 0)
                    {
                        var found = await _context.Amenities.CountAsync(x => amenityIds.Contains(x.Id));
                        if (found != amenityIds.Count)
                            throw new ArgumentException("CÃ³ tiá»‡n nghi khÃ´ng há»£p lá»‡");
                    }

                    var existingMap = await _context.RoomTypeAmenities
                        .Where(x => x.RoomTypeId == id)
                        .ToListAsync();
                    _context.RoomTypeAmenities.RemoveRange(existingMap);
                    await SaveAmenitiesAsync(id, amenityIds);
                }

                await _context.SaveChangesAsync();

                await _activityLogService.LogAsync(
                    null,
                    "UpdateRoomType",
                    "RoomType",
                    roomType.Id.ToString(),
                    $"Updated room type {roomType.Name}");

                await transaction.CommitAsync();

                return await GetAsync(roomType.Id) ?? throw new KeyNotFoundException("KhÃ´ng tÃ¬m tháº¥y loáº¡i phÃ²ng");
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task DeleteAsync(int id)
        {
            var roomType = await _context.RoomTypes
                .Include(x => x.Rooms)
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("KhÃ´ng tÃ¬m tháº¥y loáº¡i phÃ²ng");

            if (roomType.Rooms.Any())
                throw new InvalidOperationException(
                    "KhÃ´ng thá»ƒ xÃ³a loáº¡i phÃ²ng vÃ¬ váº«n cÃ²n phÃ²ng thuá»™c loáº¡i nÃ y. HÃ£y chuyá»ƒn phÃ²ng sang loáº¡i khÃ¡c trÆ°á»›c khi xÃ³a.");

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var images = await _context.RoomImages.Where(x => x.RoomTypeId == id).ToListAsync();
                if (images.Any()) _context.RoomImages.RemoveRange(images);

                var maps = await _context.RoomTypeAmenities.Where(x => x.RoomTypeId == id).ToListAsync();
                if (maps.Any()) _context.RoomTypeAmenities.RemoveRange(maps);

                var prices = await _context.RoomPrices.Where(x => x.RoomTypeId == id).ToListAsync();
                if (prices.Any()) _context.RoomPrices.RemoveRange(prices);

                _context.RoomTypes.Remove(roomType);
                await _context.SaveChangesAsync();

                await _activityLogService.LogAsync(
                    null,
                    "DeleteRoomType",
                    "RoomType",
                    roomType.Id.ToString(),
                    $"Deleted room type {roomType.Name}");

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private async Task SaveImagesAsync(int roomTypeId, List<RoomTypeImageRequest>? images)
        {
            if (images == null || images.Count == 0)
                return;

            var primarySet = false;
            var sorted = images
                .OrderBy(im => im.SortOrder)
                .ThenBy(im => im.IsPrimary ? 0 : 1)
                .Where(im => !string.IsNullOrWhiteSpace(im.ImageUrl))
                .ToList();

            foreach (var img in sorted)
            {
                var isPrimary = img.IsPrimary || !primarySet;
                if (isPrimary)
                    primarySet = true;

                _context.RoomImages.Add(new RoomImage
                {
                    RoomTypeId = roomTypeId,
                    ImageUrl = img.ImageUrl.Trim(),
                    ThumbnailUrl = string.IsNullOrWhiteSpace(img.ThumbnailUrl) ? null : img.ThumbnailUrl.Trim(),
                    IsPrimary = isPrimary,
                    SortOrder = img.SortOrder
                });
            }
        }

        private async Task SaveAmenitiesAsync(int roomTypeId, List<int> amenityIds)
        {
            if (amenityIds.Count == 0)
                return;

            foreach (var amenityId in amenityIds)
            {
                _context.RoomTypeAmenities.Add(new RoomTypeAmenity
                {
                    RoomTypeId = roomTypeId,
                    AmenityId = amenityId
                });
            }
        }

        private static string NormalizeStatus(string? status, string fallback)
        {
            var normalized = string.IsNullOrWhiteSpace(status) ? fallback : status.Trim().ToUpper();
            return normalized is "ACTIVE" or "INACTIVE" ? normalized : (normalized == "ACTIVE" ? "ACTIVE" : "INACTIVE");
        }
    }
}
