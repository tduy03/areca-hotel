using VDCD.Entities.DTO.Request;
using VDCD.Entities.DTO.Response;

namespace VDCD.Business.IService
{
    public interface IDepartmentService
    {
        Task<PagedResult<DepartmentResponse>> GetAllAsync(DepartmentFilterRequest? filter = null);
        Task<DepartmentResponse?> GetAsync(int id);
        Task<DepartmentResponse> CreateAsync(DepartmentCreateRequest request);
        Task<DepartmentResponse> UpdateAsync(int id, DepartmentUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
