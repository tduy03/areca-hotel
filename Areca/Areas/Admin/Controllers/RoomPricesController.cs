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
    public class RoomPricesController : ControllerBase
    {
        private readonly IRoomPriceService _roomPriceService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;

        public RoomPricesController(
            IRoomPriceService roomPriceService,
            IRoleService roleService,
            ICurrentUserService currentUser)
        {
            _roomPriceService = roomPriceService;
            _roleService = roleService;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] RoomPriceFilterRequest filter)
        {
            try
            {
                await Demand("ROOM_PRICES_VIEW");
                var result = await _roomPriceService.GetAllAsync(filter);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách bảng giá thành công",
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

        [HttpGet("calendar")]
        public async Task<IActionResult> GetCalendar(DateTime fromDate, DateTime toDate, string? priceType)
        {
            try
            {
                await Demand("ROOM_PRICES_VIEW");
                var result = await _roomPriceService.GetCalendarAsync(fromDate, toDate, priceType);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy calendar giá thành công",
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

        [HttpGet("inventory")]
        public async Task<IActionResult> GetInventory(DateTime fromDate, DateTime toDate)
        {
            try
            {
                await Demand("ROOM_PRICES_VIEW");
                var result = await _roomPriceService.GetInventoryAsync(fromDate, toDate);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy tồn kho phòng thành công",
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

        [HttpPut("inventory")]
        public async Task<IActionResult> UpdateInventory([FromBody] UpdateRoomInventoryRequest request)
        {
            try
            {
                await Demand("ROOM_PRICES_UPDATE");
                var saved = await _roomPriceService.UpdateInventoryAsync(request);

                return Ok(new
                {
                    status = 200,
                    message = $"Đã lưu thay đổi Đóng/Mở bán ({saved} ô)",
                    data = new { saved }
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

        [HttpPost("inventory/bulk-close")]
        public async Task<IActionResult> BulkCloseInventory([FromBody] BulkRoomInventoryCloseRequest request)
        {
            try
            {
                await Demand("ROOM_PRICES_UPDATE");
                var saved = await _roomPriceService.BulkCloseInventoryAsync(request);

                return Ok(new
                {
                    status = 200,
                    message = request.CloseAll
                        ? $"Đã đóng bán ({saved} ô)"
                        : $"Đã mở bán ({saved} ô)",
                    data = new { saved }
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
                await Demand("ROOM_PRICES_VIEW");
                var result = await _roomPriceService.GetAsync(id);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy bảng giá" });

                return Ok(new
                {
                    status = 200,
                    message = "Lấy thông tin bảng giá thành công",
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
        public async Task<IActionResult> Create([FromBody] RoomPriceCreateRequest request)
        {
            try
            {
                await Demand("ROOM_PRICES_CREATE");
                var result = await _roomPriceService.CreateAsync(request);

                return StatusCode(201, new
                {
                    status = 201,
                    message = "Tạo bảng giá thành công",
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

        [HttpPut("range")]
        public async Task<IActionResult> UpdateRange([FromBody] UpdateRoomPricesRangeRequest request)
        {
            try
            {
                await Demand("ROOM_PRICES_UPDATE");
                var created = await _roomPriceService.UpdateRangeAsync(request);

                return Ok(new
                {
                    status = 200,
                    message = $"Cập nhật giá cho khoảng ngày thành công ({created} ngày)",
                    data = new { created = created }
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
        public async Task<IActionResult> Update(int id, [FromBody] RoomPriceUpdateRequest request)
        {
            try
            {
                await Demand("ROOM_PRICES_UPDATE");
                var result = await _roomPriceService.UpdateAsync(id, request);

                return Ok(new
                {
                    status = 200,
                    message = "Cập nhật bảng giá thành công",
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
                await Demand("ROOM_PRICES_DELETE");
                await _roomPriceService.DeleteAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Xóa bảng giá thành công"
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