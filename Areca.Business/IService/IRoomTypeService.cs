using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IRoomTypeService
    {
        Task<PagedResult<RoomTypeResponse>> GetAllAsync(RoomTypeFilterRequest? filter = null);
        Task<RoomTypeResponse?> GetAsync(int id);
        Task<List<RoomTypeSummary>> GetOptionsAsync();
        Task<RoomTypeResponse> CreateAsync(RoomTypeCreateRequest request);
        Task<RoomTypeResponse> UpdateAsync(int id, RoomTypeUpdateRequest request);
        Task DeleteAsync(int id);
    }
}