using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Business.IService
{
    public interface IPublicRoomTypeService
    {
        Task<PagedResult<PublicRoomTypeResponse>> GetAllAsync(PublicRoomTypeFilterRequest? filter = null);

        /// <summary>
        /// Lấy chi tiết loại phòng theo slug (Code viết thường, ví dụ: superior) hoặc theo Id.
        /// Trả về null nếu không tìm thấy loại phòng đang hoạt động.
        /// </summary>
        Task<PublicRoomTypeDetailResponse?> GetBySlugOrIdAsync(string slugOrId, PublicRoomTypeDetailRequest? filter = null);
    }
}
