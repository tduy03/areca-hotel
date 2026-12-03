using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IAmenityService
    {
        Task<PagedResult<AmenityResponse>> GetAllAsync(AmenityFilterRequest? filter = null);
        Task<AmenityResponse?> GetAsync(int id);
        Task<List<AmenityResponse>> GetOptionsAsync();
        Task<AmenityResponse> CreateAsync(AmenityCreateRequest request);
        Task<AmenityResponse> UpdateAsync(int id, AmenityUpdateRequest request);
        Task DeleteAsync(int id);
    }
}