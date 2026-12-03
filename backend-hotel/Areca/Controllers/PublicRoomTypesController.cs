using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;

namespace Areca.Controllers
{
    [AllowAnonymous]
    [ApiController]
    [Route("api/public/roomtypes")]
    public class PublicRoomTypesController : ControllerBase
    {
        private readonly IPublicRoomTypeService _publicRoomTypeService;

        public PublicRoomTypesController(IPublicRoomTypeService publicRoomTypeService)
        {
            _publicRoomTypeService = publicRoomTypeService;
        }

        [HttpGet("{slug}")]
        public async Task<IActionResult> GetDetail(string slug, [FromQuery] PublicRoomTypeDetailRequest filter)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(slug))
                {
                    return BadRequest(new { status = 400, message = "Slug loại phòng không hợp lệ" });
                }

                var result = await _publicRoomTypeService.GetBySlugOrIdAsync(slug, filter);

                if (result == null)
                {
                    return NotFound(new { status = 404, message = "Không tìm thấy loại phòng" });
                }

                return Ok(new
                {
                    status = 200,
                    message = "Lấy chi tiết loại phòng thành công",
                    data = result
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] PublicRoomTypeFilterRequest filter)
        {
            try
            {
                var result = await _publicRoomTypeService.GetAllAsync(filter);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách loại phòng thành công",
                    data = result
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }
    }
}
