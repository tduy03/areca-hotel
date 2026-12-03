using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;

namespace Areca.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Authorize]
    [Route("api/admin/[controller]")]
    [ApiController]
    public class DepartmentsController : ControllerBase
    {
        private readonly IDepartmentService _departmentService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;

        public DepartmentsController(
            IDepartmentService departmentService,
            IRoleService roleService,
            ICurrentUserService currentUser)
        {
            _departmentService = departmentService;
            _roleService = roleService;
            _currentUser = currentUser;
        }

        private async Task Demand(string permission)
        {
            if (!_currentUser.UserId.HasValue ||
                !await _roleService.HasPermissionAsync(_currentUser.UserId.Value, permission))
            {
                throw new UnauthorizedAccessException("Bạn không có quyền thực hiện chức năng này.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] DepartmentFilterRequest filter)
        {
            try
            {
                await Demand("DEPARTMENTS_VIEW");
                var result = await _departmentService.GetAllAsync(filter);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách phòng ban thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Forbidden" });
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
                await Demand("DEPARTMENTS_VIEW");
                var result = await _departmentService.GetAsync(id);

                if (result == null)
                {
                    return NotFound(new { status = 404, message = "Không tìm thấy phòng ban" });
                }

                return Ok(new
                {
                    status = 200,
                    message = "Lấy chi tiết phòng ban thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Forbidden" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] DepartmentCreateRequest request)
        {
            try
            {
                await Demand("DEPARTMENTS_CREATE");

                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage)
                        .ToList();
                    return BadRequest(new { status = 400, message = string.Join("; ", errors) });
                }

                var result = await _departmentService.CreateAsync(request);

                return Ok(new
                {
                    status = 200,
                    message = "Tạo phòng ban thành công",
                    data = result
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { status = 400, message = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Forbidden" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] DepartmentUpdateRequest request)
        {
            try
            {
                await Demand("DEPARTMENTS_UPDATE");

                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage)
                        .ToList();
                    return BadRequest(new { status = 400, message = string.Join("; ", errors) });
                }

                var result = await _departmentService.UpdateAsync(id, request);

                return Ok(new
                {
                    status = 200,
                    message = "Cập nhật phòng ban thành công",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { status = 404, message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { status = 400, message = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Forbidden" });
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
                await Demand("DEPARTMENTS_DELETE");
                await _departmentService.DeleteAsync(id);

                return Ok(new { status = 200, message = "Xóa phòng ban thành công" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { status = 404, message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { status = 400, message = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Forbidden" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }
    }
}
