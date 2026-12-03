using PayOS.Models.Webhooks;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IBookingService
    {
        Task<PagedResult<BookingResponse>> GetListAsync(BookingFilterRequest filter);

        Task<BookingResponse?> GetByIdAsync(int id);

        Task<BookingResponse> CreateAsync(BookingCreateRequest request);

        Task<BookingResponse> UpdateAsync(int id, BookingUpdateRequest request);

        Task<bool> DeleteAsync(int id);

        Task<BookingResponse> ConfirmAsync(int id, BookingConfirmRequest? request);

        Task<BookingPricePreviewResponse> PreviewPriceAsync(BookingPricePreviewRequest request);

        Task<BookingResponse> RescheduleAsync(int id, BookingRescheduleRequest request);

        Task<BookingResponse> ChangeRoomAsync(int id, BookingChangeRoomRequest request);

        Task<BookingResponse> UpdateStatusAsync(int id, BookingStatusRequest request);

        Task<BookingResponse> CancelAsync(int id);

        Task<BookingPaymentLinkResponse?> CreatePayOSPaymentAsync(int bookingId);

        Task<BookingPaymentLinkResponse?> CreateCombinedPayOSPaymentAsync(List<int> bookingIds);

        Task<bool> CancelPayOSPaymentAsync(int bookingId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId, int paymentLinkId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentStatusAsync(int bookingId);

        Task<BookingPaymentLinkResponse?> GetPayOSPaymentByOrderCodeAsync(long orderCode);

        Task<IEnumerable<BookingPaymentLinkResponse>> GetPayOSPaymentHistoryAsync(int bookingId);

        Task<BookingPaymentStatusResponse?> ProcessPayOSWebhookAsync(WebhookData webhookData);

        /// <summary>Ghi nhận 1 lần thanh toán tại quầy (tăng Deposit + lưu ledger).</summary>
        Task<BookingResponse> RecordPaymentAsync(int bookingId, PaymentRecordRequest request);

        /// <summary>Lấy lịch sử thanh toán tại quầy của 1 booking.</summary>
        Task<List<PaymentResponse>> GetPaymentsAsync(int bookingId);
    }
}
