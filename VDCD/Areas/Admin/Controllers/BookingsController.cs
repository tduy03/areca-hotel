using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VDCD.Business.Helper;
using VDCD.Business.IService;
using VDCD.Entities.DTO.Request;

namespace VDCD.Areas.Admin.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly IBookingService _bookingService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;

        public BookingsController(
            IBookingService bookingService,
            IRoleService roleService,
            ICurrentUserService currentUser)
        {
            _bookingService = bookingService;
            _roleService = roleService;
            _currentUser = currentUser;
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Get(int id)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.GetByIdAsync(id);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy booking" });

                return Ok(new
                {
                    status = 200,
                    message = "Lấy thông tin booking thành công",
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
        public async Task<IActionResult> Create([FromBody] BookingCreateRequest request)
        {
            try
            {
                await Demand("CALENDAR_BOOKING_CREATE");
                var result = await _bookingService.CreateAsync(request);

                return StatusCode(201, new
                {
                    status = 201,
                    message = "Tạo booking thành công",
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

        [HttpPut("{id:int}/reschedule")]
        public async Task<IActionResult> Reschedule(int id, [FromBody] BookingRescheduleRequest request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.RescheduleAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Cập nhật ngày booking thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
        }

        [HttpPut("{id:int}/change-room")]
        public async Task<IActionResult> ChangeRoom(int id, [FromBody] BookingChangeRoomRequest request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.ChangeRoomAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Chuyển phòng thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
        }

        [HttpPut("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] BookingStatusRequest request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.UpdateStatusAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Cập nhật trạng thái booking thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
        }

        [HttpPost("{id:int}/cancel")]
        public async Task<IActionResult> Cancel(int id)
        {
            try
            {
                await Demand("CALENDAR_BOOKING_CANCEL");
                var result = await _bookingService.CancelAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Hủy booking thành công",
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
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        private async Task<IActionResult> ExecuteUpdateAsync(
            Func<Task<object>> action, string permission)
        {
            try
            {
                await Demand(permission);
                var result = await action();
                return Ok(result);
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