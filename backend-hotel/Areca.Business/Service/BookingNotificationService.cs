using Microsoft.EntityFrameworkCore;
using Areca.Business.IService;
using Areca.Business.Notification;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Business.Service
{
	public class BookingNotificationService : IBookingNotificationService
	{
		private const string StatusPending = "PENDING";
		private const string StatusSent = "SENT";
		private const string StatusSkipped = "SKIPPED";

		private readonly AppDbContext _context;
		private readonly INotificationPublisher _publisher;

		public BookingNotificationService(AppDbContext context, INotificationPublisher publisher)
		{
			_context = context;
			_publisher = publisher;
		}

		public async Task<PagedResult<BookingNotificationResponse>> GetListAsync(BookingNotificationFilterRequest filter)
		{
			var query = _context.BookingNotifications
				.AsNoTracking()
				.Include(x => x.Booking)
				.AsQueryable();

			if (filter.BookingId.HasValue)
				query = query.Where(x => x.BookingId == filter.BookingId.Value);

			if (!string.IsNullOrWhiteSpace(filter.Type))
				query = query.Where(x => x.Type == filter.Type.Trim().ToUpperInvariant());

			if (!string.IsNullOrWhiteSpace(filter.Status))
				query = query.Where(x => x.Status == filter.Status.Trim().ToUpperInvariant());

			if (!string.IsNullOrWhiteSpace(filter.Search))
			{
				var keyword = filter.Search.Trim();
				query = query.Where(x =>
					x.Recipient.Contains(keyword) ||
					(x.Subject != null && x.Subject.Contains(keyword)) ||
					x.Content.Contains(keyword) ||
					x.Booking.BookingCode.Contains(keyword));
			}

			var totalCount = await query.CountAsync();

			var items = await query
				.OrderByDescending(x => x.CreatedAt)
				.Skip((filter.PageNumber - 1) * filter.PageSize)
				.Take(filter.PageSize)
				.Select(x => new BookingNotificationResponse
				{
					Id = x.Id,
					BookingId = x.BookingId,
					BookingCode = x.Booking.BookingCode,
					CustomerName = x.Booking.CustomerName,
					Type = x.Type,
					Recipient = x.Recipient,
					Subject = x.Subject,
					Content = x.Content,
					Status = x.Status,
					Provider = x.Provider,
					ProviderMessageId = x.ProviderMessageId,
					SentAt = x.SentAt,
					ErrorMessage = x.ErrorMessage,
					CreatedAt = x.CreatedAt,
					UpdatedAt = x.UpdatedAt
				})
				.ToListAsync();

			return new PagedResult<BookingNotificationResponse>(items, totalCount, filter.PageNumber, filter.PageSize);
		}

		public async Task<BookingNotificationResponse?> GetByIdAsync(int id)
		{
			return await _context.BookingNotifications
				.AsNoTracking()
				.Include(x => x.Booking)
				.Where(x => x.Id == id)
				.Select(x => new BookingNotificationResponse
				{
					Id = x.Id,
					BookingId = x.BookingId,
					BookingCode = x.Booking.BookingCode,
					CustomerName = x.Booking.CustomerName,
					Type = x.Type,
					Recipient = x.Recipient,
					Subject = x.Subject,
					Content = x.Content,
					Status = x.Status,
					Provider = x.Provider,
					ProviderMessageId = x.ProviderMessageId,
					SentAt = x.SentAt,
					ErrorMessage = x.ErrorMessage,
					CreatedAt = x.CreatedAt,
					UpdatedAt = x.UpdatedAt
				})
				.FirstOrDefaultAsync();
		}

		public async Task CreateAndPublishAsync(Booking booking)
		{
			var notifications = new List<BookingNotification>();

			if (!string.IsNullOrWhiteSpace(booking.CustomerEmail))
			{
				var (subject, emailContent) = NotificationTemplateBuilder.BuildEmail(booking);
				notifications.Add(new BookingNotification
				{
					BookingId = booking.Id,
					Type = "EMAIL",
					Recipient = booking.CustomerEmail.Trim(),
					Subject = subject,
					Content = emailContent,
					Status = StatusPending,
					Provider = "SMTP",
					CreatedAt = DateTime.UtcNow
				});
			}

			if (!string.IsNullOrWhiteSpace(booking.CustomerPhone))
			{
				notifications.Add(new BookingNotification
				{
					BookingId = booking.Id,
					Type = "SMS",
					Recipient = booking.CustomerPhone.Trim(),
					Content = NotificationTemplateBuilder.BuildSms(booking),
					Status = StatusPending,
					Provider = "Dummy",
					CreatedAt = DateTime.UtcNow
				});
			}

			if (notifications.Count == 0)
				return;

			_context.BookingNotifications.AddRange(notifications);
			await _context.SaveChangesAsync();

			foreach (var item in notifications)
			{
				await _publisher.PublishAsync(new BookingNotificationEvent
				{
					NotificationId = item.Id,
					BookingId = item.BookingId,
					Type = item.Type,
					Recipient = item.Recipient,
					Subject = item.Subject,
					Content = item.Content,
					Provider = item.Provider
				});
			}
		}

		public async Task<BookingNotificationResponse?> ResendAsync(int id)
		{
			var notification = await _context.BookingNotifications
				.FirstOrDefaultAsync(x => x.Id == id);

			if (notification == null)
				throw new KeyNotFoundException("Không tìm thấy thông báo");

			if (notification.Status == StatusSent)
				throw new InvalidOperationException("Thông báo này đã được gửi thành công.");

			if (notification.Status == StatusSkipped || string.IsNullOrWhiteSpace(notification.Recipient))
				throw new InvalidOperationException("Thông báo không có người nhận hợp lệ, không thể gửi lại.");

			notification.Status = StatusPending;
			notification.ErrorMessage = null;
			notification.UpdatedAt = DateTime.UtcNow;
			await _context.SaveChangesAsync();

			await _publisher.PublishAsync(new BookingNotificationEvent
			{
				NotificationId = notification.Id,
				BookingId = notification.BookingId,
				Type = notification.Type,
				Recipient = notification.Recipient,
				Subject = notification.Subject,
				Content = notification.Content,
				Provider = notification.Provider
			});

			return await GetByIdAsync(id);
		}
	}
}