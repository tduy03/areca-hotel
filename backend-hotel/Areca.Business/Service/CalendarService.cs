using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Response;

namespace Areca.Business.Service
{
    public class CalendarService : ICalendarService
    {
        /// <summary>
        /// Trạng thái booking hợp lệ (chiếm phòng trong khoảng CheckIn -> CheckOut).
        /// </summary>
        private static readonly string[] ActiveBookingStatuses =
            { "PENDING", "CONFIRMED", "CHECKED_IN" };

        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;

        public CalendarService(
            AppDbContext context,
            IActivityLogService activityLogService)
        {
            _context = context;
            _activityLogService = activityLogService;
        }

        public async Task<CalendarResponse> GetCalendarAsync(DateTime startDate, DateTime endDate)
        {
            var start = DateTime.SpecifyKind(startDate.Date, DateTimeKind.Utc);
            var end = DateTime.SpecifyKind(endDate.Date, DateTimeKind.Utc);

            if (end < start)
                (start, end) = (end, start);

            if ((end - start).TotalDays > 121)
                throw new InvalidOperationException("Khoảng thời gian không được vượt quá 120 ngày");

            var dates = Enumerable.Range(0, (int)(end - start).TotalDays + 1)
                .Select(d => start.AddDays(d))
                .ToList();

            var rooms = await _context.Rooms
                .AsNoTracking()
                .Include(x => x.RoomType)
                .OrderBy(x => x.Floor)
                .ThenBy(x => x.RoomNumber)
                .ToListAsync();

            // Booking hợp lệ overlap khoảng thời gian calendar
            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(b => ActiveBookingStatuses.Contains(b.Status) &&
                            b.CheckInDate.Date <= end && b.CheckOutDate.Date >= start)
                .Include(b => b.BookingRooms)
                .Select(b => new BookingResponse
                {
                    Id = b.Id,
                    BookingCode = b.BookingCode,
                    CustomerName = b.CustomerName,
                    CustomerEmail = b.CustomerEmail,
                    CustomerPhone = b.CustomerPhone,
                    CheckInDate = b.CheckInDate,
                    CheckOutDate = b.CheckOutDate,
                    AdultCount = b.AdultCount,
                    ChildCount = b.ChildCount,
                    TotalPrice = b.TotalPrice,
                    Deposit = b.Deposit,
                    PaidAmount = b.Deposit,
                    Status = b.Status,
                    Note = b.Note,
                    CreatedAt = b.CreatedAt,
                    UpdatedAt = b.UpdatedAt,
                    BookingRooms = b.BookingRooms.Select(br => new BookingRoomResponse
                    {
                        Id = br.Id,
                        BookingId = br.BookingId,
                        RoomId = br.RoomId,
                        RoomNumber = br.Room != null ? br.Room.RoomNumber : null,
                        UnitPrice = br.UnitPrice,
                        TotalPrice = br.TotalPrice
                    }).ToList()
                })
                .ToListAsync();

            // Map roomId -> list of (bookingId, checkIn, checkOut)
            var bookingByRoom = bookings
                .SelectMany(b => b.BookingRooms.Select(br => new
                {
                    RoomId = br.RoomId,
                    Booking = b
                }))
                .GroupBy(x => x.RoomId)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(x => x.Booking).ToList());

            var resultRooms = new List<CalendarRoomResponse>();

            foreach (var room in rooms)
            {
                var dayResponses = new List<CalendarRoomDayResponse>();

                foreach (var date in dates)
                {
                    var overlapping = bookingByRoom.GetValueOrDefault(room.Id)?
                        .Where(b => b.CheckInDate.Date <= date && b.CheckOutDate.Date > date)
                        .OrderBy(b => b.CheckInDate)
                        .FirstOrDefault();

                    var isOccupied = overlapping != null;
                    var isReserved = !isOccupied && room.Status == "RESERVED";
                    var isAvailable = !isOccupied && room.Status == "AVAILABLE";

                    dayResponses.Add(new CalendarRoomDayResponse
                    {
                        Date = date,
                        RoomId = room.Id,
                        IsOccupied = isOccupied,
                        IsReserved = isReserved,
                        IsAvailable = isAvailable && !isReserved,
                        BookingId = overlapping?.Id,
                        BookingCode = overlapping?.BookingCode,
                        CustomerName = overlapping?.CustomerName,
                        RoomStatus = room.Status
                    });
                }

                resultRooms.Add(new CalendarRoomResponse
                {
                    RoomId = room.Id,
                    RoomNumber = room.RoomNumber,
                    RoomName = room.RoomName,
                    Floor = room.Floor,
                    RoomStatus = room.Status,
                    RoomTypeId = room.RoomTypeId,
                    RoomTypeName = room.RoomType?.Name,
                    Days = dayResponses
                });
            }

            await _activityLogService.LogAsync(
                null,
                "GetCalendar",
                "Calendar",
                null,
                $"Fetched calendar {start:yyyy-MM-dd} -> {end:yyyy-MM-dd} for {rooms.Count} rooms");

            return new CalendarResponse
            {
                StartDate = start,
                EndDate = end,
                Dates = dates,
                Rooms = resultRooms,
                Bookings = bookings
            };
        }
    }
}