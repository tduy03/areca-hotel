using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;

namespace VDCD.Business.IService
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