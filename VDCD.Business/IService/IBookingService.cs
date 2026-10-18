using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;

namespace VDCD.Business.IService
{
    public interface IBookingService
    {
        Task<BookingResponse?> GetByIdAsync(int id);

        Task<BookingResponse> CreateAsync(BookingCreateRequest request);

        Task<BookingResponse> RescheduleAsync(int id, BookingRescheduleRequest request);

        Task<BookingResponse> ChangeRoomAsync(int id, BookingChangeRoomRequest request);

        Task<BookingResponse> UpdateStatusAsync(int id, BookingStatusRequest request);

        Task<BookingResponse> CancelAsync(int id);
    }
}