using PayOS.Models.Webhooks;
using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;

namespace VDCD.Business.IService
{
    public interface IBookingService
    {
        Task<PagedResult<BookingResponse>> GetListAsync(BookingFilterRequest filter);

        Task<BookingResponse?> GetByIdAsync(int id);

        Task<BookingResponse> CreateAsync(BookingCreateRequest request);

        Task<BookingResponse> ConfirmAsync(int id, BookingConfirmRequest? request);

        Task<BookingPricePreviewResponse> PreviewPriceAsync(BookingPricePreviewRequest request);

        Task<BookingResponse> RescheduleAsync(int id, BookingRescheduleRequest request);

        Task<BookingResponse> ChangeRoomAsync(int id, BookingChangeRoomRequest request);

        Task<BookingResponse> UpdateStatusAsync(int id, BookingStatusRequest request);

        Task<BookingResponse> CancelAsync(int id);

        Task<BookingPaymentLinkResponse?> CreatePayOSPaymentAsync(int bookingId);

        Task<bool> CancelPayOSPaymentAsync(int bookingId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId, int paymentLinkId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentByOrderCodeAsync(long orderCode);

        Task<IEnumerable<BookingPaymentLinkResponse>> GetPayOSPaymentHistoryAsync(int bookingId);

        Task<BookingPaymentStatusResponse?> ProcessPayOSWebhookAsync(WebhookData webhookData);
    }
}
