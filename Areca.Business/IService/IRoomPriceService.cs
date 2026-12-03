using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IRoomPriceService
    {
        Task<PagedResult<RoomPriceResponse>> GetAllAsync(RoomPriceFilterRequest? filter = null);
        Task<RoomPriceResponse?> GetAsync(int id);
        Task<List<RoomPriceResponse>> GetListByRangeAsync(DateTime fromDate, DateTime toDate, int? roomTypeId = null);
        Task<RoomPriceResponse> CreateAsync(RoomPriceCreateRequest request);
        Task<RoomPriceResponse> UpdateAsync(int id, RoomPriceUpdateRequest request);
        Task DeleteAsync(int id);
        Task<int> UpdateRangeAsync(UpdateRoomPricesRangeRequest request);
        Task<RoomPriceCalendarResponse> GetCalendarAsync(DateTime fromDate, DateTime toDate, string? priceType = null);
        Task<RoomInventoryResponse> GetInventoryAsync(DateTime fromDate, DateTime toDate);
        Task<int> UpdateInventoryAsync(UpdateRoomInventoryRequest request);
        Task<int> BulkCloseInventoryAsync(BulkRoomInventoryCloseRequest request);
    }
}