using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;

namespace Areca.Areas.Admin.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class RoomTypesController : ControllerBase
    {
        private readonly IRoomTypeService _roomTypeService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;

        public RoomTypesController(
            IRoomTypeService roomTypeService,
            IRoleService roleService,
            ICurrentUserService currentUser)
        {
            _roomTypeService = roomTypeService;
            _roleService = roleService;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] RoomTypeFilterRequest filter)
        {
            try
            {
                await Demand("ROOM_TYPES_VIEW");
                var result = await _roomTypeService.GetAllAsync(filter);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách loại phòng thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpGet("options")]
        public async Task<IActionResult> GetOptions()
        {
            try
            {
                await Demand("ROOM_TYPES_VIEW");
                var result = await _roomTypeService.GetOptionsAsync();

                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách loại phòng thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Get(int id)
        {
            try
            {
                await Demand("ROOM_TYPES_VIEW");
                var result = await _roomTypeService.GetAsync(id);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy loại phòng" });

                return Ok(new
                {
                    status = 200,
                    message = "Lấy thông tin loại phòng thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] RoomTypeCreateRequest request)
        {
            try
            {
                await Demand("ROOM_TYPES_CREATE");
                var result = await _roomTypeService.CreateAsync(request);

                return StatusCode(201, new
                {
                    status = 201,
                    message = "Tạo loại phòng thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] RoomTypeUpdateRequest request)
        {
            try
            {
                await Demand("ROOM_TYPES_UPDATE");
                var result = await _roomTypeService.UpdateAsync(id, request);

                return Ok(new
                {
                    status = 200,
                    message = "Cập nhật loại phòng thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { status = 404, message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await Demand("ROOM_TYPES_DELETE");
                await _roomTypeService.DeleteAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Xóa loại phòng thành công"
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { status = 404, message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        private async Task Demand(string permission)
        {
            if (!_currentUser.UserId.HasValue ||
                !await _roleService.HasPermissionAsync(_currentUser.UserId.Value, permission))
            {
                throw new UnauthorizedAccessException("Bạn không có quyền thực hiện chức năng này.");
            }
        }
    }
}