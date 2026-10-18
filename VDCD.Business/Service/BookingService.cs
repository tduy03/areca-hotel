using Microsoft.EntityFrameworkCore;
using VDCD.Business.IService;
using VDCD.DataAccess;
using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;

namespace VDCD.Business.Service
{
    public class BookingService : IBookingService
    {
        /// <summary>
        /// Trạng thái booking chiếm phòng (giữ phòng).
        /// </summary>
        private static readonly string[] ActiveBookingStatuses =
            { "PENDING", "CONFIRMED", "CHECKED_IN" };

        private static readonly Dictionary<string, string[]> AllowedTransitions = new()
        {
            ["PENDING"] = new[] { "CONFIRMED", "CANCELLED" },
            ["CONFIRMED"] = new[] { "CHECKED_IN", "CANCELLED" },
            ["CHECKED_IN"] = new[] { "CHECKED_OUT" },
            ["CHECKED_OUT"] = Array.Empty<string>(),
            ["CANCELLED"] = Array.Empty<string>()
        };

        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public BookingService(AppDbContext context, IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<BookingResponse?> GetByIdAsync(int id)
        {
            var booking = await _context.Bookings
                .AsNoTracking()
                .Include(x => x.BookingRooms)
                .ThenInclude(x => x.Room)
                .FirstOrDefaultAsync(x => x.Id == id);

            return booking == null ? null : MapBooking(booking);
        }

        public async Task<BookingResponse> CreateAsync(BookingCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var from = DateTime.SpecifyKind(request.CheckInDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(request.CheckOutDate.Date, DateTimeKind.Utc);
            ValidateRange(from, to);

            var roomIds = request.RoomIds.Distinct().ToList();
            if (roomIds.Count == 0)
                throw new InvalidOperationException("Booking phải có ít nhất 1 phòng");

            var rooms = await _context.Rooms
                .AsNoTracking()
                .Where(x => roomIds.Contains(x.Id))
                .ToListAsync();
            if (rooms.Count != roomIds.Count)
                throw new InvalidOperationException("Có phòng không tồn tại trong hệ thống");

            await EnsureAvailableAsync(roomIds, from, to, null);

            var nextId = (await _context.Bookings.MaxAsync(x => (int?)x.Id) ?? 0) + 1;
            var booking = new VDCD.Entities.Entities.Booking
            {
                BookingCode = $"BK{DateTime.UtcNow:yyyyMMdd}{nextId:00000}",
                CustomerName = request.CustomerName.Trim(),
                CustomerEmail = request.CustomerEmail?.Trim(),
                CustomerPhone = request.CustomerPhone?.Trim(),
                CheckInDate = from,
                CheckOutDate = to,
                AdultCount = request.AdultCount > 0 ? request.AdultCount : 1,
                ChildCount = request.ChildCount > 0 ? request.ChildCount : 0,
                Status = "CONFIRMED",
                Note = request.Note?.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            foreach (var room in rooms)
            {
                var (unitPrice, totalPrice) = await ComputeRoomPriceAsync(room.RoomTypeId, from, to);
                booking.BookingRooms.Add(new VDCD.Entities.Entities.BookingRoom
                {
                    RoomId = room.Id,
                    UnitPrice = unitPrice,
                    TotalPrice = totalPrice
                });
                booking.TotalPrice += totalPrice;
            }

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateBooking",
                "Booking",
                booking.Id.ToString(),
                $"Created booking {booking.BookingCode} for {booking.CustomerName}");

            return await GetByIdAsync(booking.Id)
                ?? throw new InvalidOperationException("Tạo booking thất bại");
        }

        public async Task<BookingResponse> RescheduleAsync(int id, BookingRescheduleRequest request)
        {
            var booking = await GetBookingWithRoomsAsync(id);

            var from = DateTime.SpecifyKind(request.CheckInDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(request.CheckOutDate.Date, DateTimeKind.Utc);
            ValidateRange(from, to);

            var roomIds = booking.BookingRooms.Select(x => x.RoomId).ToList();
            await EnsureAvailableAsync(roomIds, from, to, id);

            booking.CheckInDate = from;
            booking.CheckOutDate = to;
            booking.UpdatedAt = DateTime.UtcNow;
            booking.TotalPrice = 0m;

            foreach (var br in booking.BookingRooms)
            {
                var room = await _context.Rooms.AsNoTracking().FirstOrDefaultAsync(x => x.Id == br.RoomId);
                if (room == null)
                    continue;
                var (unitPrice, totalPrice) = await ComputeRoomPriceAsync(room.RoomTypeId, from, to);
                br.UnitPrice = unitPrice;
                br.TotalPrice = totalPrice;
                booking.TotalPrice += totalPrice;
            }

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "RescheduleBooking",
                "Booking",
                booking.Id.ToString(),
                $"Rescheduled booking {booking.BookingCode} to {from:yyyy-MM-dd} -> {to:yyyy-MM-dd}");

            return await GetByIdAsync(booking.Id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        public async Task<BookingResponse> ChangeRoomAsync(int id, BookingChangeRoomRequest request)
        {
            var booking = await GetBookingWithRoomsAsync(id);

            var bookingRoom = booking.BookingRooms.FirstOrDefault(x => x.RoomId == request.RoomId)
                ?? throw new InvalidOperationException("Phòng hiện tại không nằm trong booking này");

            if (request.NewRoomId == request.RoomId)
                return await GetByIdAsync(booking.Id) ?? throw new KeyNotFoundException("Không tìm thấy booking");

            var newRoom = await _context.Rooms.AsNoTracking().FirstOrDefaultAsync(x => x.Id == request.NewRoomId)
                ?? throw new InvalidOperationException("Phòng mới không tồn tại");

            var otherRoomIds = booking.BookingRooms
                .Where(x => x.Id != bookingRoom.Id)
                .Select(x => x.RoomId)
                .ToList();

            var conflictRoomIds = await GetConflictingRoomIdsAsync(
                new List<int> { request.NewRoomId },
                otherRoomIds,
                booking.CheckInDate,
                booking.CheckOutDate,
                id);

            if (conflictRoomIds.Count > 0)
                throw new InvalidOperationException(
                    $"Phòng {newRoom.RoomNumber} đã có booking trong khoảng thời gian này");

            var oldRoomNumber = bookingRoom.Room?.RoomNumber ?? request.RoomId.ToString();

            bookingRoom.RoomId = request.NewRoomId;
            bookingRoom.UnitPrice = await GetResolvedNightPriceAsync(newRoom.RoomTypeId, booking.CheckInDate);
            bookingRoom.TotalPrice = await SumNightPriceAsync(newRoom.RoomTypeId, booking.CheckInDate, booking.CheckOutDate);
            booking.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "ChangeRoomBooking",
                "Booking",
                booking.Id.ToString(),
                $"Changed room {oldRoomNumber} -> {newRoom.RoomNumber} for booking {booking.BookingCode}");

            return await GetByIdAsync(booking.Id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        public async Task<BookingResponse> UpdateStatusAsync(int id, BookingStatusRequest request)
        {
            var booking = await GetBookingWithRoomsAsync(id);
            var target = request.Status.Trim().ToUpper();

            if (!AllowedTransitions.TryGetValue(booking.Status, out var allowed) ||
                !allowed.Contains(target))
            {
                throw new InvalidOperationException(
                    $"Không thể chuyển trạng thái từ '{booking.Status}' sang '{target}'");
            }

            booking.Status = target;
            booking.UpdatedAt = DateTime.UtcNow;

            if (target == "CHECKED_IN")
            {
                foreach (var br in booking.BookingRooms)
                {
                    if (br.Room is { Status: "AVAILABLE" or "RESERVED" or "CLEANING" })
                        br.Room.Status = "OCCUPIED";
                }
            }
            else if (target == "CHECKED_OUT")
            {
                foreach (var br in booking.BookingRooms)
                {
                    if (br.Room is { Status: "OCCUPIED" or "AVAILABLE" or "RESERVED" })
                        br.Room.Status = "CLEANING";
                }
            }

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateBookingStatus",
                "Booking",
                booking.Id.ToString(),
                $"Booking {booking.BookingCode} status -> {target}");

            return await GetByIdAsync(booking.Id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        public async Task<BookingResponse> CancelAsync(int id)
        {
            var booking = await GetBookingWithRoomsAsync(id);

            if (booking.Status is "CHECKED_OUT" or "CANCELLED")
                throw new InvalidOperationException("Booking đã kết thúc, không thể hủy");

            booking.Status = "CANCELLED";
            booking.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CancelBooking",
                "Booking",
                booking.Id.ToString(),
                $"Cancelled booking {booking.BookingCode}");

            return await GetByIdAsync(booking.Id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        private async Task<VDCD.Entities.Entities.Booking> GetBookingWithRoomsAsync(int id)
        {
            return await _context.Bookings
                .Include(x => x.BookingRooms)
                .ThenInclude(x => x.Room)
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        private static void ValidateRange(DateTime from, DateTime to)
        {
            if (to <= from)
                throw new InvalidOperationException("Ngày trả phòng phải sau ngày nhận phòng");
            if ((to - from).TotalDays > 60)
                throw new InvalidOperationException("Thời gian booking không được quá 60 ngày");
        }

        /// <summary>
        /// Kiểm tra các phòng còn trống trong khoảng [from, to). Không cho trùng booking đang sửa.
        /// </summary>
        private async Task EnsureAvailableAsync(List<int> roomIds, DateTime from, DateTime to, int? excludeBookingId)
        {
            var conflictIds = await GetConflictingRoomIdsAsync(roomIds, null, from, to, excludeBookingId);
            if (conflictIds.Count == 0)
                return;

            var roomNumbers = await _context.Rooms
                .AsNoTracking()
                .Where(x => conflictIds.Contains(x.Id))
                .OrderBy(x => x.RoomNumber)
                .Select(x => x.RoomNumber)
                .ToListAsync();

            throw new InvalidOperationException(
                $"Phòng {string.Join(", ", roomNumbers)} đã có booking trong khoảng thời gian này");
        }

        private async Task<List<int>> GetConflictingRoomIdsAsync(
            List<int> roomIds,
            List<int>? alsoCheckRoomIds,
            DateTime from,
            DateTime to,
            int? excludeBookingId)
        {
            var checkIds = roomIds.Concat(alsoCheckRoomIds ?? new List<int>()).Distinct().ToList();

            var rows = await _context.BookingRooms
                .AsNoTracking()
                .Join(
                    _context.Bookings.AsNoTracking(),
                    br => br.BookingId,
                    b => b.Id,
                    (br, b) => new { br.RoomId, b.Id, b.Status, b.CheckInDate, b.CheckOutDate })
                .Where(x => checkIds.Contains(x.RoomId))
                .ToListAsync();

            return rows
                .Where(x =>
                    ActiveBookingStatuses.Contains(x.Status) &&
                    x.CheckInDate < to &&
                    x.CheckOutDate > from &&
                    (!excludeBookingId.HasValue || x.Id != excludeBookingId.Value))
                .Select(x => x.RoomId)
                .Distinct()
                .ToList();
        }

        /// <summary>
        /// Resolve giá 1 đêm cho 1 loại phòng (ưu tiên theo Priority, rồi theo Id mới nhất).
        /// </summary>
        private async Task<decimal> GetResolvedNightPriceAsync(int roomTypeId, DateTime date)
        {
            var d = DateTime.SpecifyKind(date.Date, DateTimeKind.Utc);
            var candidates = await _context.RoomPrices
                .AsNoTracking()
                .Where(x => x.RoomTypeId == roomTypeId && x.Status == "ACTIVE" && x.StartDate.Date <= d && x.EndDate.Date >= d)
                .OrderByDescending(x => x.Priority)
                .ThenByDescending(x => x.Id)
                .Select(x => x.Price)
                .FirstOrDefaultAsync();

            return candidates > 0 ? candidates : 0m;
        }

        private async Task<decimal> SumNightPriceAsync(int roomTypeId, DateTime from, DateTime to)
        {
            var total = 0m;
            for (var date = from; date < to; date = date.AddDays(1))
            {
                total += await GetResolvedNightPriceAsync(roomTypeId, date);
            }
            return total;
        }

        private async Task<(decimal UnitPrice, decimal TotalPrice)> ComputeRoomPriceAsync(
            int roomTypeId, DateTime from, DateTime to)
        {
            var unit = await GetResolvedNightPriceAsync(roomTypeId, from);
            var total = await SumNightPriceAsync(roomTypeId, from, to);
            return (unit, total);
        }

        private static BookingResponse MapBooking(VDCD.Entities.Entities.Booking booking)
        {
            return new BookingResponse
            {
                Id = booking.Id,
                BookingCode = booking.BookingCode,
                CustomerName = booking.CustomerName,
                CustomerEmail = booking.CustomerEmail,
                CustomerPhone = booking.CustomerPhone,
                CheckInDate = booking.CheckInDate,
                CheckOutDate = booking.CheckOutDate,
                AdultCount = booking.AdultCount,
                ChildCount = booking.ChildCount,
                TotalPrice = booking.TotalPrice,
                Status = booking.Status,
                Note = booking.Note,
                CreatedAt = booking.CreatedAt,
                UpdatedAt = booking.UpdatedAt,
                BookingRooms = booking.BookingRooms
                    .Select(br => new BookingRoomResponse
                    {
                        Id = br.Id,
                        BookingId = br.BookingId,
                        RoomId = br.RoomId,
                        RoomNumber = br.Room?.RoomNumber,
                        UnitPrice = br.UnitPrice,
                        TotalPrice = br.TotalPrice
                    })
                    .ToList()
            };
        }
    }
}