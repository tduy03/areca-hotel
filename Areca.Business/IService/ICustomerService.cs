using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface ICustomerService
    {
        Task<PagedResult<CustomerResponse>> GetListAsync(CustomerFilterRequest filter);
        Task<CustomerResponse?> GetByIdAsync(int id);
        Task<CustomerResponse> CreateAsync(CustomerCreateRequest request);
        Task<CustomerResponse> UpdateAsync(int id, CustomerUpdateRequest request);
        Task<bool> DeleteAsync(int id);
        Task<CustomerResponse?> FindOrCreateAsync(string? email, string? phone);
        Task<List<CustomerBookingSummaryResponse>> GetBookingsAsync(int customerId);
    }
}