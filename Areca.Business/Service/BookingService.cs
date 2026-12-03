using Microsoft.EntityFrameworkCore;
using PayOS;
using PayOS.Models.V2.PaymentRequests;
using PayOS.Models.Webhooks;
using PayOS.Resources.V2.PaymentRequests;
using PayOS.Resources.Webhooks;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.Service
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
            ["CONFIRMED"] = new[] { "CHECKED_IN", "CANCELLED", "PENDING" },
            ["CHECKED_IN"] = new[] { "CHECKED_OUT" },
            ["CHECKED_OUT"] = Array.Empty<string>(),
            ["CANCELLED"] = Array.Empty<string>()
        };

        private readonly AppDbContext _context;
        private readonly IActivityLogService _activityLogService;
        private readonly IPayOSClientProvider _payOSClientProvider;
        private readonly IBookingNotificationService _notificationService;
        private readonly Areca.Business.Helper.ICurrentUserService _currentUser;

        public BookingService(
            AppDbContext context,
            IActivityLogService activityLogService,
            IPayOSClientProvider payOSClientProvider,
            IBookingNotificationService notificationService,
            Areca.Business.Helper.ICurrentUserService currentUser)
        {
            _context = context;
            _activityLogService = activityLogService;
            _payOSClientProvider = payOSClientProvider;
            _notificationService = notificationService;
            _currentUser = currentUser;
        }

        private static readonly string HotelCodeAbbreviation = "Areca";

        private async Task<string> GenerateBookingCodeAsync(DateTime now)
        {
            var yearLastDigit = (now.Year % 10).ToString();
            var datePart = $"{yearLastDigit}{now:MM}{now:dd}";
            var random = new Random();

            for (var attempt = 0; attempt < 10; attempt++)
            {
                var randomPart = random.Next(0, 1000).ToString("D3");
                var code = $"{HotelCodeAbbreviation}{datePart}{randomPart}";
                var exists = await _context.Bookings.AnyAsync(b => b.BookingCode == code);
                if (!exists)
                    return code;
            }

            throw new InvalidOperationException("Không thể tạo mã booking duy nhất, vui lòng thử lại.");
        }

        public async Task<PagedResult<BookingResponse>> GetListAsync(BookingFilterRequest filter)
        {
            var query = _context.Bookings
                .AsNoTracking()
                .Include(x => x.RoomType)
                .Include(x => x.BookingRooms)
                    .ThenInclude(x => x.Room)
                    .ThenInclude(r => r.RoomType)
                .Include(x => x.BookingPayments)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Tab))
            {
                var tab = filter.Tab.Trim().ToUpperInvariant();
                switch (tab)
                {
                    case "DEPOSITED":
                        query = query.Where(b => b.Deposit > 0 && b.Status != "CANCELLED");
                        break;
                    case "CHECK_IN_TODAY":
                        var today = DateTime.UtcNow.Date;
                        query = query.Where(b => b.CheckInDate.Date == today && b.Status != "CANCELLED");
                        break;
                    case "CHECK_OUT_TODAY":
                        var todayCheckout = DateTime.UtcNow.Date;
                        query = query.Where(b => b.CheckOutDate.Date == todayCheckout && b.Status != "CANCELLED");
                        break;
                    case "TEMP_HOLD":
                        query = query.Where(b => b.Status == "PENDING" && b.Note != null && b.Note.Contains("TEMP_HOLD"));
                        break;
                    case "IN_HOUSE":
                    case "CHECKED_IN":
                        query = query.Where(b => b.Status == "CHECKED_IN");
                        break;
                    case "PENDING":
                        query = query.Where(b => b.Status == "PENDING");
                        break;
                    case "CONFIRMED":
                        query = query.Where(b => b.Status == "CONFIRMED");
                        break;
                    case "COMPLETED":
                    case "CHECKED_OUT":
                        query = query.Where(b => b.Status == "CHECKED_OUT");
                        break;
                    case "CANCELLED":
                        query = query.Where(b => b.Status == "CANCELLED");
                        break;
                    case "ALL":
                    default:
                        break;
                }
            }
            else if (!string.IsNullOrWhiteSpace(filter.Status))
            {
                var status = filter.Status.Trim().ToUpperInvariant();
                query = query.Where(b => b.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(filter.Search))
            {
                var search = filter.Search.Trim().ToLower();
                query = query.Where(b =>
                    b.BookingCode.ToLower().Contains(search) ||
                    b.CustomerName.ToLower().Contains(search) ||
                    (b.CustomerPhone != null && b.CustomerPhone.ToLower().Contains(search)) ||
                    (b.CustomerEmail != null && b.CustomerEmail.ToLower().Contains(search)));
            }

            if (filter.RoomTypeId.HasValue && filter.RoomTypeId.Value > 0)
            {
                query = query.Where(b =>
                    b.RoomTypeId == filter.RoomTypeId.Value ||
                    b.BookingRooms.Any(br => br.Room.RoomTypeId == filter.RoomTypeId.Value));
            }

            if (filter.CheckInDateFrom.HasValue)
            {
                var fromDate = DateTime.SpecifyKind(filter.CheckInDateFrom.Value.Date, DateTimeKind.Utc);
                query = query.Where(b => b.CheckInDate >= fromDate);
            }

            if (filter.CheckInDateTo.HasValue)
            {
                var toDate = DateTime.SpecifyKind(filter.CheckInDateTo.Value.Date.AddDays(1).AddTicks(-1), DateTimeKind.Utc);
                query = query.Where(b => b.CheckInDate <= toDate);
            }

            var totalCount = await query.CountAsync();

            var pageNumber = filter.PageNumber > 0 ? filter.PageNumber : 1;
            var pageSize = filter.PageSize > 0 ? filter.PageSize : 10;

            var items = await query
                .OrderByDescending(b => b.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var mapped = items.Select(MapBooking).ToList();

            return new PagedResult<BookingResponse>(mapped, totalCount, pageNumber, pageSize);
        }

        public async Task<BookingResponse?> GetByIdAsync(int id)
        {
            var booking = await _context.Bookings
                .AsNoTracking()
                .Include(x => x.RoomType)
                .Include(x => x.BookingRooms)
                    .ThenInclude(x => x.Room)
                    .ThenInclude(r => r.RoomType)
                .Include(x => x.BookingPayments)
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

            var nights = (int)(to - from).TotalDays;
            if (nights <= 0) nights = 1;

            // Find or create customer if CustomerId not provided but email/phone available
            int? customerId = request.CustomerId;
            Areca.Entities.Entities.Customer? customer = null;

            if (!customerId.HasValue && (!string.IsNullOrWhiteSpace(request.CustomerEmail) || !string.IsNullOrWhiteSpace(request.CustomerPhone)))
            {
                customer = await _context.Customers
                    .FirstOrDefaultAsync(c =>
                        (!string.IsNullOrWhiteSpace(request.CustomerEmail) && c.Email == request.CustomerEmail) ||
                        (!string.IsNullOrWhiteSpace(request.CustomerPhone) && c.Phone == request.CustomerPhone));

                if (customer == null)
                {
                    customer = new Areca.Entities.Entities.Customer
                    {
                        FullName = request.CustomerName.Trim(),
                        Email = request.CustomerEmail?.Trim(),
                        Phone = request.CustomerPhone?.Trim(),
                        Address = request.CustomerAddress?.Trim(),
                        CreatedAt = DateTime.UtcNow
                    };
                    _context.Customers.Add(customer);
                    await _context.SaveChangesAsync();
                }

                customerId = customer.Id;
            }

            var bookingCode = await GenerateBookingCodeAsync(DateTime.UtcNow);
            var booking = new Areca.Entities.Entities.Booking
            {
                BookingCode = bookingCode,
                CustomerId = customerId,
                CustomerName = request.CustomerName.Trim(),
                CustomerEmail = request.CustomerEmail?.Trim(),
                CustomerPhone = request.CustomerPhone?.Trim(),
                CustomerAddress = request.CustomerAddress?.Trim(),
                Channel = request.Channel?.Trim(),
                SaleStaff = request.SaleStaff?.Trim(),
                PaymentGroupId = request.PaymentGroupId?.Trim(),
                CheckInDate = from,
                CheckOutDate = to,
                AdultCount = request.AdultCount > 0 ? request.AdultCount : 1,
                ChildCount = request.ChildCount >= 0 ? request.ChildCount : 0,
                BabyCount = request.BabyCount >= 0 ? request.BabyCount : 0,
                RoomCount = request.RoomCount > 0 ? request.RoomCount : 1,
                RoomTypeId = request.RoomTypeId,
                IsRoomAssigned = request.IsRoomAssigned,
                Surcharge = request.Surcharge,
                DiscountAmount = request.DiscountAmount,
                Deposit = request.Deposit,
                PaymentMethod = request.PaymentMethod?.Trim(),
                RequireInvoice = request.RequireInvoice,
                IsVatIncluded = request.IsVatIncluded,
                InvoiceInfo = request.InvoiceInfo?.Trim(),
                VatInvoiceCode = request.VatInvoiceCode?.Trim(),
                SpecialRequest = request.SpecialRequest?.Trim(),
                InternalNote = request.InternalNote?.Trim(),
                Note = request.Note?.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            if (request.IsRoomAssigned)
            {
                var roomIds = request.RoomIds.Distinct().ToList();
                if (roomIds.Count == 0)
                    throw new InvalidOperationException("Vui lòng chọn ít nhất 1 phòng khi tích chọn Xếp phòng");

                var rooms = await _context.Rooms
                    .AsNoTracking()
                    .Where(x => roomIds.Contains(x.Id))
                    .ToListAsync();
                if (rooms.Count != roomIds.Count)
                    throw new InvalidOperationException("Có phòng không tồn tại trong hệ thống");

                await EnsureAvailableAsync(roomIds, from, to, null);

                booking.RoomCount = rooms.Count;
                if (!booking.RoomTypeId.HasValue && rooms.Count > 0)
                {
                    booking.RoomTypeId = rooms[0].RoomTypeId;
                }
                booking.Status = "CONFIRMED";

                decimal calculatedTotal = 0m;
                foreach (var room in rooms)
                {
                    decimal unitPrice;
                    decimal totalPrice;
                    if (request.UnitPrice > 0)
                    {
                        unitPrice = request.UnitPrice;
                        totalPrice = unitPrice * nights;
                    }
                    else
                    {
                        (unitPrice, totalPrice) = await ComputeRoomPriceAsync(room.RoomTypeId, from, to);
                    }

                    booking.BookingRooms.Add(new Areca.Entities.Entities.BookingRoom
                    {
                        RoomId = room.Id,
                        UnitPrice = unitPrice,
                        TotalPrice = totalPrice
                    });
                    calculatedTotal += totalPrice;
                }

                booking.UnitPrice = request.UnitPrice > 0
                    ? request.UnitPrice
                    : (rooms.Count > 0 ? booking.BookingRooms.First().UnitPrice : 0m);
                booking.TotalPrice = calculatedTotal;
            }
            else
            {
                booking.Status = "PENDING";
                booking.IsRoomAssigned = false;

                decimal unitPrice = request.UnitPrice;
                decimal totalPrice = 0m;

                if (request.RoomTypeId.HasValue)
                {
                    if (unitPrice <= 0)
                    {
                        unitPrice = await GetResolvedNightPriceAsync(request.RoomTypeId.Value, from);
                    }
                    var nightsPrice = request.UnitPrice > 0
                        ? request.UnitPrice * nights
                        : await SumNightPriceAsync(request.RoomTypeId.Value, from, to);
                    totalPrice = nightsPrice * booking.RoomCount;
                }
                else if (unitPrice > 0)
                {
                    totalPrice = unitPrice * nights * booking.RoomCount;
                }

                booking.UnitPrice = unitPrice;
                booking.TotalPrice = totalPrice;
            }

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreateBooking",
                "Booking",
                booking.Id.ToString(),
                $"Created booking {booking.BookingCode} for {booking.CustomerName}");

            // Gửi email xác nhận ngay khi khách thanh toán tại quầy (COUNTER)
            if (string.Equals(booking.PaymentMethod?.Trim(), "COUNTER", StringComparison.OrdinalIgnoreCase))
            {
                await _notificationService.CreateAndPublishAsync(booking);
            }

            return await GetByIdAsync(booking.Id)
                ?? throw new InvalidOperationException("Tạo booking thất bại");
        }

        public async Task<BookingResponse> UpdateAsync(int id, BookingUpdateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var booking = await GetBookingWithRoomsAsync(id);

            if (booking.Status == "CANCELLED" || booking.Status == "CHECKED_OUT")
                throw new InvalidOperationException("Không thể chỉnh sửa đơn đã hủy hoặc đã hoàn thành");

            var from = DateTime.SpecifyKind(request.CheckInDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(request.CheckOutDate.Date, DateTimeKind.Utc);
            ValidateRange(from, to);

            var nights = (int)(to - from).TotalDays;
            if (nights <= 0) nights = 1;

            booking.CustomerId = request.CustomerId;
            booking.CustomerName = request.CustomerName.Trim();
            booking.CustomerEmail = request.CustomerEmail?.Trim();
            booking.CustomerPhone = request.CustomerPhone?.Trim();
            booking.CustomerAddress = request.CustomerAddress?.Trim();
            booking.Channel = request.Channel?.Trim();
            booking.SaleStaff = request.SaleStaff?.Trim();
            booking.CheckInDate = from;
            booking.CheckOutDate = to;
            booking.AdultCount = request.AdultCount > 0 ? request.AdultCount : 1;
            booking.ChildCount = request.ChildCount >= 0 ? request.ChildCount : 0;
            booking.BabyCount = request.BabyCount >= 0 ? request.BabyCount : 0;
            booking.Surcharge = request.Surcharge;
            booking.DiscountAmount = request.DiscountAmount;
            booking.Deposit = request.Deposit;
            booking.PaymentMethod = request.PaymentMethod?.Trim();
            booking.RequireInvoice = request.RequireInvoice;
            booking.IsVatIncluded = request.IsVatIncluded;
            booking.InvoiceInfo = request.InvoiceInfo?.Trim();
            booking.VatInvoiceCode = request.VatInvoiceCode?.Trim();
            booking.SpecialRequest = request.SpecialRequest?.Trim();
            booking.InternalNote = request.InternalNote?.Trim();
            booking.Note = request.Note?.Trim();
            booking.UpdatedAt = DateTime.UtcNow;

            // Hỗ trợ nhiều hạng phòng: mỗi phòng trong BookingRooms mang hạng phòng riêng của nó.
            // Khi có "Xếp phòng", thay toàn bộ danh sách phòng bằng các phòng được chọn (có thể thuộc nhiều hạng phòng khác nhau).
            if (request.IsRoomAssigned)
            {
                var roomIds = request.RoomIds.Distinct().ToList();
                if (roomIds.Count == 0)
                    throw new InvalidOperationException("Vui lòng chọn ít nhất 1 phòng khi tích chọn Xếp phòng");

                var rooms = await _context.Rooms
                    .AsNoTracking()
                    .Where(x => roomIds.Contains(x.Id))
                    .ToListAsync();
                if (rooms.Count != roomIds.Count)
                    throw new InvalidOperationException("Có phòng không tồn tại trong hệ thống");

                await EnsureAvailableAsync(roomIds, from, to, id);

                _context.BookingRooms.RemoveRange(booking.BookingRooms);
                booking.BookingRooms.Clear();

                decimal calculatedTotal = 0m;
                foreach (var room in rooms)
                {
                    decimal unitPrice;
                    decimal totalPrice;
                    if (request.UnitPrice > 0)
                    {
                        unitPrice = request.UnitPrice;
                        totalPrice = unitPrice * nights;
                    }
                    else
                    {
                        (unitPrice, totalPrice) = await ComputeRoomPriceAsync(room.RoomTypeId, from, to);
                    }

                    booking.BookingRooms.Add(new Areca.Entities.Entities.BookingRoom
                    {
                        RoomId = room.Id,
                        UnitPrice = unitPrice,
                        TotalPrice = totalPrice
                    });
                    calculatedTotal += totalPrice;
                }

                booking.RoomCount = rooms.Count;
                booking.RoomTypeId = rooms[0].RoomTypeId;
                booking.UnitPrice = request.UnitPrice > 0
                    ? request.UnitPrice
                    : booking.BookingRooms.First().UnitPrice;
                booking.TotalPrice = calculatedTotal;
                booking.IsRoomAssigned = true;

                if (booking.Status == "PENDING")
                {
                    booking.Status = "CONFIRMED";
                }
            }
            else
            {
                booking.IsRoomAssigned = false;

                decimal unitPrice = request.UnitPrice;
                decimal totalPrice = 0m;

                booking.RoomCount = request.RoomCount > 0 ? request.RoomCount : 1;
                booking.RoomTypeId = request.RoomTypeId ?? booking.RoomTypeId;

                if (booking.RoomTypeId.HasValue)
                {
                    if (unitPrice <= 0)
                    {
                        unitPrice = await GetResolvedNightPriceAsync(booking.RoomTypeId.Value, from);
                    }
                    var nightsPrice = request.UnitPrice > 0
                        ? request.UnitPrice * nights
                        : await SumNightPriceAsync(booking.RoomTypeId.Value, from, to);
                    totalPrice = nightsPrice * booking.RoomCount;
                }
                else if (unitPrice > 0)
                {
                    totalPrice = unitPrice * nights * booking.RoomCount;
                }

                booking.UnitPrice = unitPrice;
                booking.TotalPrice = totalPrice;

                if (booking.Status == "CONFIRMED")
                {
                    booking.Status = "PENDING";
                }
            }

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "UpdateBooking",
                "Booking",
                booking.Id.ToString(),
                $"Updated booking {booking.BookingCode} for {booking.CustomerName}");

            return await GetByIdAsync(booking.Id)
                ?? throw new InvalidOperationException("Cập nhật booking thất bại");
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var booking = await _context.Bookings
                .Include(x => x.BookingRooms)
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");

            if (booking.Status == "CHECKED_IN")
                throw new InvalidOperationException("Không thể xóa đơn đang trong thời gian lưu trú");

            var code = booking.BookingCode;

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "DeleteBooking",
                "Booking",
                id.ToString(),
                $"Deleted booking {code}");

            return true;
        }

        public async Task<BookingResponse> ConfirmAsync(int id, BookingConfirmRequest? request)
        {
            var booking = await _context.Bookings
                .Include(x => x.BookingRooms)
                    .ThenInclude(x => x.Room)
                .FirstOrDefaultAsync(x => x.Id == id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");

            if (booking.Status == "CANCELLED" || booking.Status == "CHECKED_OUT")
                throw new InvalidOperationException("Không thể xác nhận booking đã hủy hoặc đã trả phòng");

            if (request?.RoomIds != null && request.RoomIds.Count > 0)
            {
                var roomIds = request.RoomIds.Distinct().ToList();
                var rooms = await _context.Rooms
                    .AsNoTracking()
                    .Where(x => roomIds.Contains(x.Id))
                    .ToListAsync();
                if (rooms.Count != roomIds.Count)
                    throw new InvalidOperationException("Có phòng không tồn tại trong hệ thống");

                await EnsureAvailableAsync(roomIds, booking.CheckInDate, booking.CheckOutDate, booking.Id);

                _context.BookingRooms.RemoveRange(booking.BookingRooms);
                booking.BookingRooms.Clear();

                var nights = (int)(booking.CheckOutDate - booking.CheckInDate).TotalDays;
                if (nights <= 0) nights = 1;

                decimal calculatedTotal = 0m;
                foreach (var room in rooms)
                {
                    decimal unitPrice;
                    decimal totalPrice;
                    if (booking.UnitPrice > 0)
                    {
                        unitPrice = booking.UnitPrice;
                        totalPrice = unitPrice * nights;
                    }
                    else
                    {
                        (unitPrice, totalPrice) = await ComputeRoomPriceAsync(room.RoomTypeId, booking.CheckInDate, booking.CheckOutDate);
                    }

                    booking.BookingRooms.Add(new Areca.Entities.Entities.BookingRoom
                    {
                        RoomId = room.Id,
                        UnitPrice = unitPrice,
                        TotalPrice = totalPrice
                    });
                    calculatedTotal += totalPrice;
                }

                booking.RoomCount = rooms.Count;
                booking.IsRoomAssigned = true;
                if (!booking.RoomTypeId.HasValue && rooms.Count > 0)
                {
                    booking.RoomTypeId = rooms[0].RoomTypeId;
                }
                booking.TotalPrice = calculatedTotal;
            }

            var wasAlreadyConfirmed = booking.Status == "CONFIRMED";

            booking.Status = "CONFIRMED";
            booking.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Booking thanh toán tại quầy đã gửi email ngay khi tạo, không gửi lại khi xác nhận
            var isCounterPayment = string.Equals(booking.PaymentMethod?.Trim(), "COUNTER", StringComparison.OrdinalIgnoreCase);

            if (!wasAlreadyConfirmed && !isCounterPayment)
            {
                await _notificationService.CreateAndPublishAsync(booking);
            }

            await _activityLogService.LogAsync(
                null,
                "ConfirmBooking",
                "Booking",
                booking.Id.ToString(),
                $"Confirmed booking {booking.BookingCode}");

            return await GetByIdAsync(booking.Id)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");
        }

        public async Task<BookingPricePreviewResponse> PreviewPriceAsync(BookingPricePreviewRequest request)
        {
            var from = DateTime.SpecifyKind(request.CheckInDate.Date, DateTimeKind.Utc);
            var to = DateTime.SpecifyKind(request.CheckOutDate.Date, DateTimeKind.Utc);
            ValidateRange(from, to);

            var roomType = await _context.RoomTypes.AsNoTracking().FirstOrDefaultAsync(x => x.Id == request.RoomTypeId);
            var roomCount = request.RoomCount > 0 ? request.RoomCount : 1;
            var nights = (int)(to - from).TotalDays;
            if (nights <= 0) nights = 1;

            var dailyPrices = new List<DailyPriceDetail>();
            decimal sumDaily = 0m;

            for (var d = from; d < to; d = d.AddDays(1))
            {
                decimal price;
                if (request.CustomUnitPrice.HasValue && request.CustomUnitPrice.Value > 0)
                {
                    price = request.CustomUnitPrice.Value;
                }
                else
                {
                    price = await GetResolvedNightPriceAsync(request.RoomTypeId, d);
                }
                dailyPrices.Add(new DailyPriceDetail { Date = d, Price = price });
                sumDaily += price;
            }

            var unitPrice = dailyPrices.FirstOrDefault()?.Price ?? 0m;
            var totalPrice = sumDaily * roomCount;

            return new BookingPricePreviewResponse
            {
                RoomTypeId = request.RoomTypeId,
                RoomTypeName = roomType?.Name,
                Nights = nights,
                RoomCount = roomCount,
                UnitPrice = unitPrice,
                TotalPrice = totalPrice,
                DailyPrices = dailyPrices
            };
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
                    br.CheckInAt ??= DateTime.UtcNow;
                }
            }
            else if (target == "CHECKED_OUT")
            {
                foreach (var br in booking.BookingRooms)
                {
                    if (br.Room is { Status: "OCCUPIED" or "AVAILABLE" or "RESERVED" })
                        br.Room.Status = "CLEANING";
                    br.CheckOutAt ??= DateTime.UtcNow;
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

        private async Task<Areca.Entities.Entities.Booking> GetBookingWithRoomsAsync(int id)
        {
            return await _context.Bookings
                .Include(x => x.RoomType)
                .Include(x => x.BookingRooms)
                    .ThenInclude(x => x.Room)
                    .ThenInclude(r => r.RoomType)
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

        public async Task<BookingPaymentLinkResponse?> CreatePayOSPaymentAsync(int bookingId)
        {
            var booking = await _context.Bookings
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == bookingId)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");

            if (booking.Status == "CANCELLED" || booking.Status == "CHECKED_OUT")
                throw new InvalidOperationException("Không thể tạo thanh toán cho booking đã hủy hoặc đã trả phòng");

            var vatAmount = booking.IsVatIncluded
                ? Math.Round(booking.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                : 0m;
            var payable = booking.TotalPrice + booking.Surcharge + vatAmount - booking.DiscountAmount;
            var remaining = Math.Max(0m, payable - booking.Deposit);
            var amount = (long)Math.Ceiling(remaining);
            if (amount <= 0)
                throw new InvalidOperationException("Booking đã thanh toán đủ, không cần tạo link thanh toán");

            var existingLink = await _context.BookingPaymentLinks
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.BookingId == bookingId && !x.IsPaid && x.ExpiredAt > DateTime.UtcNow);
            if (existingLink != null)
            {
                return MapPaymentLink(existingLink);
            }

            var client = await _payOSClientProvider.GetClientAsync();
            var settings = await _payOSClientProvider.GetSettingsAsync();

            // Kiểm tra config PayOS
            if (string.IsNullOrWhiteSpace(settings.ClientId) || string.IsNullOrWhiteSpace(settings.ApiKey) || string.IsNullOrWhiteSpace(settings.ChecksumKey))
            {
                throw new InvalidOperationException("Chưa cấu hình PayOS. Vui lòng thiết lập ClientId, ApiKey, ChecksumKey trong appsettings.json");
            }

            var orderCode = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            var items = new List<PaymentLinkItem>
            {
                new PaymentLinkItem
                {
                    Name = "Thanh toan don dat phong",
                    Quantity = 1,
                    Price = amount
                }
            };

            var request = new CreatePaymentLinkRequest
            {
                OrderCode = orderCode,
                Amount = amount,
                Description = "Thanh toan don dat phong",
                Items = items,
                ReturnUrl = settings.ReturnUrl,
                CancelUrl = settings.CancelUrl,
                ExpiredAt = DateTimeOffset.UtcNow.AddMinutes(15).ToUnixTimeSeconds()
            };

            var paymentRequests = new PaymentRequests(client);
            var createPaymentResult = await paymentRequests.CreateAsync(request);

            var paymentLink = new Areca.Entities.Entities.BookingPaymentLink
            {
                BookingId = bookingId,
                OrderCode = createPaymentResult.OrderCode,
                PaymentLinkId = createPaymentResult.PaymentLinkId,
                Amount = amount,
                CheckoutUrl = createPaymentResult.CheckoutUrl,
                QrCode = createPaymentResult.QrCode,
                ReturnUrl = settings.ReturnUrl,
                CancelUrl = settings.CancelUrl,
                IsPaid = false,
                CreatedAt = DateTime.UtcNow,
                ExpiredAt = DateTime.UtcNow.AddMinutes(15)
            };

            _context.BookingPaymentLinks.Add(paymentLink);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreatePayOSPayment",
                "Booking",
                bookingId.ToString(),
                $"Created PayOS payment link for booking {booking.BookingCode}, orderCode: {createPaymentResult.OrderCode}");

            return MapPaymentLink(paymentLink);
        }

        public async Task<BookingPaymentLinkResponse?> CreateCombinedPayOSPaymentAsync(List<int> bookingIds)
        {
            if (bookingIds == null || bookingIds.Count == 0)
                throw new InvalidOperationException("Chưa có booking nào để thanh toán");

            var bookingIdSet = bookingIds.Distinct().ToList();
            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(x => bookingIdSet.Contains(x.Id))
                .ToListAsync();

            if (bookings.Count != bookingIdSet.Count)
                throw new InvalidOperationException("Có booking không tồn tại trong hệ thống");

            if (bookings.Any(x => x.Status == "CANCELLED" || x.Status == "CHECKED_OUT"))
                throw new InvalidOperationException("Không thể tạo thanh toán cho booking đã hủy hoặc đã trả phòng");

            long amount = 0;
            foreach (var booking in bookings.OrderBy(x => x.Id))
            {
                var vatAmount = booking.IsVatIncluded
                    ? Math.Round(booking.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                    : 0m;
                var payable = booking.TotalPrice + booking.Surcharge + vatAmount - booking.DiscountAmount;
                var remaining = Math.Max(0m, payable - booking.Deposit);
                amount += (long)Math.Ceiling(remaining);
            }

            if (amount <= 0)
                throw new InvalidOperationException("Các booking đã thanh toán đủ, không cần tạo link thanh toán");

            var firstBooking = bookings.OrderBy(x => x.Id).First();

            var existingLink = await _context.BookingPaymentLinks
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.BookingId == firstBooking.Id && !x.IsPaid && x.ExpiredAt > DateTime.UtcNow);
            if (existingLink != null)
            {
                return MapPaymentLink(existingLink);
            }

            var client = await _payOSClientProvider.GetClientAsync();
            var settings = await _payOSClientProvider.GetSettingsAsync();

            if (string.IsNullOrWhiteSpace(settings.ClientId) || string.IsNullOrWhiteSpace(settings.ApiKey) || string.IsNullOrWhiteSpace(settings.ChecksumKey))
            {
                throw new InvalidOperationException("Chưa cấu hình PayOS. Vui lòng thiết lập ClientId, ApiKey, ChecksumKey trong appsettings.json");
            }

            var orderCode = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            var items = new List<PaymentLinkItem>
            {
                new PaymentLinkItem
                {
                    Name = "Thanh toan don dat phong",
                    Quantity = 1,
                    Price = amount
                }
            };

            var request = new CreatePaymentLinkRequest
            {
                OrderCode = orderCode,
                Amount = amount,
                Description = "Thanh toan don dat phong",
                Items = items,
                ReturnUrl = settings.ReturnUrl,
                CancelUrl = settings.CancelUrl,
                ExpiredAt = DateTimeOffset.UtcNow.AddMinutes(15).ToUnixTimeSeconds()
            };

            var paymentRequests = new PaymentRequests(client);
            var createPaymentResult = await paymentRequests.CreateAsync(request);

            var paymentLink = new Areca.Entities.Entities.BookingPaymentLink
            {
                BookingId = firstBooking.Id,
                OrderCode = createPaymentResult.OrderCode,
                PaymentLinkId = createPaymentResult.PaymentLinkId,
                Amount = amount,
                CheckoutUrl = createPaymentResult.CheckoutUrl,
                QrCode = createPaymentResult.QrCode,
                ReturnUrl = settings.ReturnUrl,
                CancelUrl = settings.CancelUrl,
                IsPaid = false,
                CreatedAt = DateTime.UtcNow,
                ExpiredAt = DateTime.UtcNow.AddMinutes(15)
            };

            _context.BookingPaymentLinks.Add(paymentLink);
            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "CreatePayOSCombinedPayment",
                "Booking",
                string.Join(",", bookingIdSet),
                $"Created combined PayOS payment link amount: {amount} for bookings: {string.Join(",", bookingIdSet)}");

            return MapPaymentLink(paymentLink);
        }

        public async Task<bool> CancelPayOSPaymentAsync(int bookingId)
        {
            var paymentLink = await _context.BookingPaymentLinks
                .Where(x => x.BookingId == bookingId && !x.IsPaid)
                .OrderByDescending(x => x.CreatedAt)
                .FirstOrDefaultAsync();

            if (paymentLink == null)
                return false;

            var client = await _payOSClientProvider.GetClientAsync();
            var paymentRequests = new PaymentRequests(client);
            try
            {
                await paymentRequests.CancelAsync(paymentLink.OrderCode, "Hủy thanh toán booking");
            }
            catch
            {
            }

            paymentLink.IsPaid = true;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId, int paymentLinkId)
        {
            var paymentLink = await _context.BookingPaymentLinks
                .FirstOrDefaultAsync(x => x.Id == paymentLinkId && x.BookingId == bookingId);

            if (paymentLink == null)
                return null;

            await SyncFromPayOSAsync(paymentLink);

            return MapPaymentLink(paymentLink);
        }

        public async Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId)
        {
            var paymentLink = await _context.BookingPaymentLinks
                .Where(x => x.BookingId == bookingId)
                .OrderByDescending(x => x.CreatedAt)
                .FirstOrDefaultAsync();

            if (paymentLink == null)
                return null;

            await SyncFromPayOSAsync(paymentLink);

            return MapPaymentLink(paymentLink);
        }

        public async Task<BookingPaymentLinkResponse?> GetPayOSPaymentByOrderCodeAsync(long orderCode)
        {
            var paymentLink = await _context.BookingPaymentLinks
                .Include(x => x.Booking)
                .FirstOrDefaultAsync(x => x.OrderCode == orderCode);

            if (paymentLink == null)
                return null;

            await SyncFromPayOSAsync(paymentLink);

            return MapPaymentLink(paymentLink);
        }

        public async Task<IEnumerable<BookingPaymentLinkResponse>> GetPayOSPaymentHistoryAsync(int bookingId)
        {
            var links = await _context.BookingPaymentLinks
                .AsNoTracking()
                .Where(x => x.BookingId == bookingId)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return links.Select(MapPaymentLink).ToList();
        }

        /// <summary>
        /// Ghi nhận 1 lần thanh toán tại quầy: cộng vào Deposit (nguồn tổng đã thu) + lưu ledger.
        /// </summary>
        public async Task<BookingResponse> RecordPaymentAsync(int bookingId, PaymentRecordRequest request)
        {
            if (request.Amount <= 0)
                throw new InvalidOperationException("Số tiền phải lớn hơn 0");

            var method = string.IsNullOrWhiteSpace(request.Method) ? "CASH" : request.Method.Trim().ToUpperInvariant();

            var booking = await _context.Bookings
                .Include(x => x.BookingRooms)
                    .ThenInclude(x => x.Room)
                    .ThenInclude(r => r.RoomType)
                .Include(x => x.RoomType)
                .Include(x => x.BookingPayments)
                .FirstOrDefaultAsync(x => x.Id == bookingId)
                ?? throw new KeyNotFoundException("Không tìm thấy booking");

            if (booking.Status == "CANCELLED")
                throw new InvalidOperationException("Không thể ghi nhận thanh toán cho đơn đã hủy");

            var vatAmount = booking.IsVatIncluded
                ? Math.Round(booking.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                : 0m;
            var payable = booking.TotalPrice + booking.Surcharge + vatAmount - booking.DiscountAmount;
            var paid = booking.Deposit;
            var remaining = Math.Max(0m, payable - paid);

            if (request.Amount > remaining)
                throw new InvalidOperationException($"Số tiền vượt quá số còn lại phải thu ({remaining:N0}đ)");

            var type = string.IsNullOrWhiteSpace(request.Type)
                ? (paid <= 0 ? "DEPOSIT" : "REMAINING")
                : request.Type.Trim().ToUpperInvariant();
            if (type != "DEPOSIT" && type != "REMAINING")
                type = "REMAINING";

            var payment = new Areca.Entities.Entities.BookingPayment
            {
                BookingId = booking.Id,
                Type = type,
                Method = method,
                Amount = request.Amount,
                Status = "SUCCESS",
                Note = request.Note?.Trim(),
                CreatedBy = _currentUser.Username,
                CreatedAt = DateTime.UtcNow
            };
            _context.BookingPayments.Add(payment);

            // Deposit là tổng đã thu (cộng dồn), nhất quán với PayOS webhook.
            booking.Deposit += request.Amount;
            booking.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            await _activityLogService.LogAsync(
                null,
                "RecordPayment",
                "Booking",
                booking.Id.ToString(),
                $"Ghi nhận thanh toán {request.Amount:N0}đ ({method}) cho booking {booking.BookingCode}");

            return MapBooking(booking);
        }

        /// <summary>
        /// Lịch sử thanh toán tại quầy của 1 booking (không tính link PayOS online).
        /// </summary>
        public async Task<List<PaymentResponse>> GetPaymentsAsync(int bookingId)
        {
            var exists = await _context.Bookings.AsNoTracking().AnyAsync(x => x.Id == bookingId);
            if (!exists)
                throw new KeyNotFoundException("Không tìm thấy booking");

            var payments = await _context.BookingPayments
                .AsNoTracking()
                .Where(x => x.BookingId == bookingId)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return payments.Select(p => new PaymentResponse
            {
                Id = p.Id,
                BookingId = p.BookingId,
                Type = p.Type,
                Method = p.Method,
                Amount = p.Amount,
                Status = p.Status,
                Note = p.Note,
                CreatedBy = p.CreatedBy,
                CreatedAt = p.CreatedAt
            }).ToList();
        }

        private async Task SyncFromPayOSAsync(Areca.Entities.Entities.BookingPaymentLink paymentLink)
        {
            if (paymentLink.IsPaid)
                return;

            var client = await _payOSClientProvider.GetClientAsync();
            var paymentRequests = new PaymentRequests(client);
            var paymentInfo = await paymentRequests.GetAsync(paymentLink.OrderCode);

            if (paymentInfo.Status != PaymentLinkStatus.Paid)
                return;

            paymentLink.IsPaid = true;
            paymentLink.PaidAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            var booking = await _context.Bookings.FindAsync(paymentLink.BookingId);
            if (booking != null)
            {
                await FinalizeGroupPaymentAsync(booking, paymentLink.Amount, "PayOSPaymentCompleted");
            }
        }

        private async Task FinalizeGroupPaymentAsync(Areca.Entities.Entities.Booking primaryBooking, decimal paidAmount, string logName)
        {
            var targets = new List<Areca.Entities.Entities.Booking> { primaryBooking };

            if (!string.IsNullOrWhiteSpace(primaryBooking.PaymentGroupId))
            {
                var siblings = await _context.Bookings
                    .Where(x => x.PaymentGroupId == primaryBooking.PaymentGroupId && x.Id != primaryBooking.Id)
                    .ToListAsync();
                targets.AddRange(siblings);
            }

            foreach (var booking in targets)
            {
                if (booking.Status == "CANCELLED" || booking.Status == "CHECKED_OUT")
                    continue;

                var justConfirmed = booking.Status == "PENDING";

                if (targets.Count == 1)
                {
                    booking.Deposit += paidAmount;
                }
                else
                {
                    var vatAmount = booking.IsVatIncluded
                        ? Math.Round(booking.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                        : 0m;
                    var payable = booking.TotalPrice + booking.Surcharge + vatAmount - booking.DiscountAmount;
                    booking.Deposit = Math.Max(booking.Deposit, payable);
                }

                if (justConfirmed)
                {
                    booking.Status = "CONFIRMED";
                }
                booking.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                if (justConfirmed)
                {
                    await _notificationService.CreateAndPublishAsync(booking);
                }

                await _activityLogService.LogAsync(
                    null,
                    logName,
                    "Booking",
                    booking.Id.ToString(),
                    $"PayOS payment amount: {paidAmount} completed for booking {booking.BookingCode}");
            }
        }

        public async Task<BookingPaymentStatusResponse?> ProcessPayOSWebhookAsync(WebhookData webhookData)
        {
            if (webhookData == null)
                throw new ArgumentNullException(nameof(webhookData));

            var paymentLink = await _context.BookingPaymentLinks
                .FirstOrDefaultAsync(x => x.OrderCode == webhookData.OrderCode);

            if (paymentLink == null)
            {
                return new BookingPaymentStatusResponse
                {
                    Success = false,
                    Message = "Không tìm thấy link thanh toán",
                    Status = "NOT_FOUND",
                    OrderCode = webhookData.OrderCode
                };
            }

            var isSuccess = webhookData.Code == "00";

            if (isSuccess && !paymentLink.IsPaid)
            {
                paymentLink.IsPaid = true;
                paymentLink.PaidAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                var booking = await _context.Bookings.FindAsync(paymentLink.BookingId);
                if (booking != null)
                {
                    await FinalizeGroupPaymentAsync(booking, paymentLink.Amount, "PayOSWebhookPayment");
                }

                return new BookingPaymentStatusResponse
                {
                    Success = true,
                    Message = "Thanh toán thành công",
                    Status = "PAID",
                    Amount = paymentLink.Amount,
                    OrderCode = paymentLink.OrderCode,
                    PaidAt = paymentLink.PaidAt
                };
            }

            return new BookingPaymentStatusResponse
            {
                Success = isSuccess,
                Message = isSuccess ? "Thanh toán thành công" : "Giao dịch thanh toán không thành công",
                Status = isSuccess ? "PAID" : webhookData.Code,
                Amount = paymentLink.IsPaid ? paymentLink.Amount : (decimal?)null,
                OrderCode = paymentLink.OrderCode
            };
        }

        private static BookingPaymentLinkResponse MapPaymentLink(Areca.Entities.Entities.BookingPaymentLink link)
        {
            return new BookingPaymentLinkResponse
            {
                Id = link.Id,
                BookingId = link.BookingId,
                OrderCode = link.OrderCode,
                PaymentLinkId = link.PaymentLinkId,
                Amount = link.Amount,
                CheckoutUrl = link.CheckoutUrl,
                QrCode = link.QrCode,
                ReturnUrl = link.ReturnUrl,
                CancelUrl = link.CancelUrl,
                IsPaid = link.IsPaid,
                CreatedAt = link.CreatedAt,
                ExpiredAt = link.ExpiredAt,
                PaidAt = link.PaidAt
            };
        }

        private static BookingResponse MapBooking(Areca.Entities.Entities.Booking booking)
        {
            var vatAmount = booking.IsVatIncluded
                ? Math.Round(booking.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                : 0m;
            var payable = booking.TotalPrice + booking.Surcharge + vatAmount - booking.DiscountAmount;
            var remaining = Math.Max(0m, payable - booking.Deposit);

            return new BookingResponse
            {
                Id = booking.Id,
                BookingCode = booking.BookingCode,
                CustomerId = booking.CustomerId,
                CustomerName = booking.CustomerName,
                CustomerEmail = booking.CustomerEmail,
                CustomerPhone = booking.CustomerPhone,
                CustomerAddress = booking.CustomerAddress,
                Channel = booking.Channel,
                SaleStaff = booking.SaleStaff,
                PaymentGroupId = booking.PaymentGroupId,
                CheckInDate = booking.CheckInDate,
                CheckOutDate = booking.CheckOutDate,
                AdultCount = booking.AdultCount,
                ChildCount = booking.ChildCount,
                BabyCount = booking.BabyCount,
                RoomCount = booking.RoomCount > 0 ? booking.RoomCount : (booking.BookingRooms.Count > 0 ? booking.BookingRooms.Count : 1),
                RoomTypeId = booking.RoomTypeId ?? booking.BookingRooms.FirstOrDefault()?.Room?.RoomTypeId,
                RoomTypeName = booking.RoomType?.Name ?? booking.BookingRooms.FirstOrDefault()?.Room?.RoomType?.Name,
                IsRoomAssigned = booking.IsRoomAssigned,
                UnitPrice = booking.UnitPrice,
                TotalPrice = booking.TotalPrice,
                Surcharge = booking.Surcharge,
                DiscountAmount = booking.DiscountAmount,
                Deposit = booking.Deposit,
                PaidAmount = booking.Deposit,
                PayableAmount = payable,
                RemainingAmount = remaining,
                PaymentMethod = booking.PaymentMethod,
                RequireInvoice = booking.RequireInvoice,
                IsVatIncluded = booking.IsVatIncluded,
                InvoiceInfo = booking.InvoiceInfo,
                VatInvoiceCode = booking.VatInvoiceCode,
                SpecialRequest = booking.SpecialRequest,
                InternalNote = booking.InternalNote,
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
                        RoomName = br.Room?.RoomName,
                        RoomTypeId = br.Room?.RoomTypeId ?? 0,
                        RoomTypeName = br.Room?.RoomType?.Name,
                        UnitPrice = br.UnitPrice,
                        TotalPrice = br.TotalPrice,
                        CheckInAt = br.CheckInAt,
                        CheckOutAt = br.CheckOutAt
                    })
                    .ToList(),
                Payments = (booking.BookingPayments ?? new List<Areca.Entities.Entities.BookingPayment>())
                    .OrderByDescending(p => p.CreatedAt)
                    .Select(p => new PaymentResponse
                    {
                        Id = p.Id,
                        BookingId = p.BookingId,
                        Type = p.Type,
                        Method = p.Method,
                        Amount = p.Amount,
                        Status = p.Status,
                        Note = p.Note,
                        CreatedBy = p.CreatedBy,
                        CreatedAt = p.CreatedAt
                    })
                    .ToList()
            };
        }
    }
}