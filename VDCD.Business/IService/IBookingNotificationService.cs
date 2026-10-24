using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;
using VDCD.Entities.Entities;

namespace VDCD.Business.IService
{
	public interface IBookingNotificationService
	{
		Task<PagedResult<BookingNotificationResponse>> GetListAsync(BookingNotificationFilterRequest filter);

		Task<BookingNotificationResponse?> GetByIdAsync(int id);

		/// <summary>
		/// Tạo bản ghi email/sms cho booking (PENDING) và publish vào queue.
		/// Booking phải xác nhận Between (CONFIRMED/đã thanh toán) để gửi.
		/// </summary>
		Task CreateAndPublishAsync(Booking booking);

		Task<BookingNotificationResponse?> ResendAsync(int id);
	}
}