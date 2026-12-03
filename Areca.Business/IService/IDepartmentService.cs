using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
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
