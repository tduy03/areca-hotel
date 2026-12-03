using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
    public class CustomerService : ICustomerService
    {
        private readonly AppDbContext _context;

        public CustomerService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<CustomerResponse>> GetListAsync(CustomerFilterRequest filter)
        {
            var query = _context.Customers
                .AsNoTracking()
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Keyword))
            {
                var keyword = filter.Keyword.Trim().ToLower();
                query = query.Where(c =>
                    c.FullName.ToLower().Contains(keyword) ||
                    (c.Email != null && c.Email.ToLower().Contains(keyword)) ||
                    (c.Phone != null && c.Phone.ToLower().Contains(keyword)) ||
                    (c.IdCard != null && c.IdCard.ToLower().Contains(keyword)));
            }

            if (!string.IsNullOrWhiteSpace(filter.Gender))
            {
                var gender = filter.Gender.Trim().ToUpperInvariant();
                query = query.Where(c => c.Gender == gender);
            }

            if (filter.HasBooking.HasValue)
            {
                if (filter.HasBooking.Value)
                {
                    query = query.Where(c => c.Bookings.Any());
                }
                else
                {
                    query = query.Where(c => !c.Bookings.Any());
                }
            }

            var totalCount = await query.CountAsync();

            var pageNumber = filter.PageNumber > 0 ? filter.PageNumber : 1;
            var pageSize = filter.PageSize > 0 ? filter.PageSize : 10;

            var sortBy = string.IsNullOrWhiteSpace(filter.SortBy) ? "CreatedAt" : filter.SortBy;
            var isDescending = filter.IsDescending;

            query = sortBy switch
            {
                "FullName" => isDescending ? query.OrderByDescending(c => c.FullName) : query.OrderBy(c => c.FullName),
                "BookingCount" => isDescending ? query.OrderByDescending(c => c.Bookings.Count) : query.OrderBy(c => c.Bookings.Count),
                "TotalSpent" => isDescending ? query.OrderByDescending(c => c.Bookings.Sum(b => b.TotalPrice)) : query.OrderBy(c => c.Bookings.Sum(b => b.TotalPrice)),
                "LastBookingAt" => isDescending ? query.OrderByDescending(c => c.Bookings.Max(b => (DateTime?)b.CreatedAt)) : query.OrderBy(c => c.Bookings.Max(b => (DateTime?)b.CreatedAt)),
                _ => isDescending ? query.OrderByDescending(c => c.CreatedAt) : query.OrderBy(c => c.CreatedAt)
            };

            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var customerIds = items.Select(c => c.Id).ToList();

            // Pre-load booking counts and totals
            var bookingStats = await _context.Bookings
                .AsNoTracking()
                .Where(b => customerIds.Contains(b.CustomerId!.Value))
                .GroupBy(b => b.CustomerId!.Value)
                .Select(g => new
                {
                    CustomerId = g.Key,
                    BookingCount = g.Count(),
                    TotalSpent = g.Sum(b => b.TotalPrice),
                    LastBookingAt = g.Max(b => (DateTime?)b.CreatedAt)
                })
                .ToDictionaryAsync(x => x.CustomerId);

            var mapped = items.Select(c =>
            {
                bookingStats.TryGetValue(c.Id, out var stats);
                return new CustomerResponse
                {
                    Id = c.Id,
                    FullName = c.FullName,
                    Email = c.Email,
                    Phone = c.Phone,
                    Address = c.Address,
                    IdCard = c.IdCard,
                    DateOfBirth = c.DateOfBirth,
                    Gender = c.Gender,
                    Note = c.Note,
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt,
                    BookingCount = stats?.BookingCount ?? 0,
                    TotalSpent = stats?.TotalSpent ?? 0m,
                    LastBookingAt = stats?.LastBookingAt
                };
            }).ToList();

            return new PagedResult<CustomerResponse>(mapped, totalCount, pageNumber, pageSize);
        }

        public async Task<CustomerResponse?> GetByIdAsync(int id)
        {
            var customer = await _context.Customers
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == id);

            if (customer == null)
                return null;

            var stats = await _context.Bookings
                .AsNoTracking()
                .Where(b => b.CustomerId == id)
                .GroupBy(b => b.CustomerId!.Value)
                .Select(g => new
                {
                    BookingCount = g.Count(),
                    TotalSpent = g.Sum(b => b.TotalPrice),
                    LastBookingAt = g.Max(b => (DateTime?)b.CreatedAt)
                })
                .FirstOrDefaultAsync();

            return new CustomerResponse
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Email = customer.Email,
                Phone = customer.Phone,
                Address = customer.Address,
                IdCard = customer.IdCard,
                DateOfBirth = customer.DateOfBirth,
                Gender = customer.Gender,
                Note = customer.Note,
                CreatedAt = customer.CreatedAt,
                UpdatedAt = customer.UpdatedAt,
                BookingCount = stats?.BookingCount ?? 0,
                TotalSpent = stats?.TotalSpent ?? 0m,
                LastBookingAt = stats?.LastBookingAt
            };
        }

        public async Task<CustomerResponse> CreateAsync(CustomerCreateRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            var customer = new Customer
            {
                FullName = request.FullName.Trim(),
                Email = request.Email?.Trim(),
                Phone = request.Phone?.Trim(),
                Address = request.Address?.Trim(),
                IdCard = request.IdCard?.Trim(),
                DateOfBirth = request.DateOfBirth,
                Gender = request.Gender?.Trim().ToUpperInvariant(),
                Note = request.Note?.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();

            return await GetByIdAsync(customer.Id) ?? throw new InvalidOperationException("Tạo khách hàng thất bại");
        }

        public async Task<CustomerResponse> UpdateAsync(int id, CustomerUpdateRequest request)
        {
            var customer = await _context.Customers.FindAsync(id)
                ?? throw new KeyNotFoundException("Không tìm thấy khách hàng");

            if (!string.IsNullOrWhiteSpace(request.FullName))
                customer.FullName = request.FullName.Trim();
            if (request.Email != null)
                customer.Email = request.Email.Trim();
            if (request.Phone != null)
                customer.Phone = request.Phone.Trim();
            if (request.Address != null)
                customer.Address = request.Address.Trim();
            if (request.IdCard != null)
                customer.IdCard = request.IdCard.Trim();
            if (request.DateOfBirth.HasValue)
                customer.DateOfBirth = request.DateOfBirth;
            if (!string.IsNullOrWhiteSpace(request.Gender))
                customer.Gender = request.Gender.Trim().ToUpperInvariant();
            if (request.Note != null)
                customer.Note = request.Note.Trim();

            customer.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetByIdAsync(id) ?? throw new InvalidOperationException("Cập nhật khách hàng thất bại");
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var customer = await _context.Customers.FindAsync(id);
            if (customer == null)
                return false;

            _context.Customers.Remove(customer);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<CustomerResponse?> FindOrCreateAsync(string? email, string? phone)
        {
            if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(phone))
                return null;

            var customer = await _context.Customers
                .AsNoTracking()
                .FirstOrDefaultAsync(c =>
                    (!string.IsNullOrWhiteSpace(email) && c.Email == email) ||
                    (!string.IsNullOrWhiteSpace(phone) && c.Phone == phone));

            if (customer == null)
            {
                // This is just for lookup - actual creation should be done via CreateAsync
                return null;
            }

            return await GetByIdAsync(customer.Id);
        }

        public async Task<List<CustomerBookingSummaryResponse>> GetBookingsAsync(int customerId)
        {
            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(b => b.CustomerId == customerId)
                .Include(b => b.RoomType)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();

            return bookings.Select(b =>
            {
                var vatAmount = b.IsVatIncluded
                    ? Math.Round(b.TotalPrice * 0.13m, MidpointRounding.AwayFromZero)
                    : 0m;
                var payable = b.TotalPrice + b.Surcharge + vatAmount - b.DiscountAmount;
                var remaining = Math.Max(0m, payable - b.Deposit);

                return new CustomerBookingSummaryResponse
                {
                    Id = b.Id,
                    BookingCode = b.BookingCode,
                    CheckInDate = b.CheckInDate,
                    CheckOutDate = b.CheckOutDate,
                    RoomTypeName = b.RoomType?.Name,
                    RoomCount = b.RoomCount,
                    PayableAmount = payable,
                    Deposit = b.Deposit,
                    RemainingAmount = remaining,
                    Status = b.Status,
                    CreatedAt = b.CreatedAt
                };
            }).ToList();
        }
    }
}