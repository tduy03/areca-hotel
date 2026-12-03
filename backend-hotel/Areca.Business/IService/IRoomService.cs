using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IRoomService
    {
        Task<PagedResult<RoomResponse>> GetAllAsync(RoomFilterRequest? filter = null);
        Task<RoomResponse?> GetAsync(int id);
        Task<List<RoomResponse>> GetOptionsAsync();
        Task<RoomResponse> CreateAsync(RoomCreateRequest request);
        Task<RoomResponse> UpdateAsync(int id, RoomUpdateRequest request);
        Task DeleteAsync(int id);
    }
}