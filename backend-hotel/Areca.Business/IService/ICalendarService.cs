using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface ICalendarService
    {
        Task<CalendarResponse> GetCalendarAsync(DateTime startDate, DateTime endDate);
    }
}