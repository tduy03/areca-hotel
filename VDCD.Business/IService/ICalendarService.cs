using VDCD.Entities.DTO.Response;

namespace VDCD.Business.IService
{
    public interface ICalendarService
    {
        Task<CalendarResponse> GetCalendarAsync(DateTime startDate, DateTime endDate);
    }
}