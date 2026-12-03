using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Areas.Admin.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class BookingNotificationsController : ControllerBase
    {
        private readonly IBookingNotificationService _notificationService;
        private readonly ICurrentUserService _currentUser;
        private readonly IRoleService _roleService;

        public BookingNotificationsController(
            IBookingNotificationService notificationService,
            ICurrentUserService currentUser,
            IRoleService roleService)
        {
            _notificationService = notificationService;
            _currentUser = currentUser;
            _roleService = roleService;
        }

        private async Task<IActionResult?> Demand(string permission)
        {
            if (!_currentUser.UserId.HasValue ||
                !await _roleService.HasPermissionAsync(_currentUser.UserId.Value, permission))
            {
                return StatusCode(StatusCodes.Status403Forbidden, ApiResponse<object>.Fail("Bạn không có quyền thực hiện thao tác này.", 403));
            }

            return null;
        }

        /// <summary>
        /// Lấy lịch sử thông báo đặt phòng (phân trang + lọc theo booking/loại/trạng thái/tìm kiếm)
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] BookingNotificationFilterRequest request)
        {
            var deny = await Demand("BOOKING_NOTIFICATIONS_VIEW");
            if (deny != null) return deny;

            var result = await _notificationService.GetListAsync(request);

            return Ok(new
            {
                status = StatusCodes.Status200OK,
                message = "Lấy danh sách thông báo thành công.",
                data = result
            });
        }

        /// <summary>
        /// Chi tiết một thông báo
        /// </summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var deny = await Demand("BOOKING_NOTIFICATIONS_VIEW");
            if (deny != null) return deny;

            var result = await _notificationService.GetByIdAsync(id);
            if (result == null)
            {
                return NotFound(new
                {
                    status = StatusCodes.Status404NotFound,
                    message = "Không tìm thấy thông báo.",
                    data = (object?)null
                });
            }

            return Ok(new
            {
                status = StatusCodes.Status200OK,
                message = "Lấy chi tiết thông báo thành công.",
                data = result
            });
        }

        /// <summary>
        /// Gửi lại thông báo (chỉ áp dụng cho bản ghi PENDING/FAILED/SKIPPED-không-có-người-nhận-hợp-lệ)
        /// </summary>
        [HttpPost("{id:int}/resend")]
        public async Task<IActionResult> Resend(int id)
        {
            var deny = await Demand("BOOKING_NOTIFICATIONS_RESEND");
            if (deny != null) return deny;

            try
            {
                var result = await _notificationService.ResendAsync(id);
                return Ok(new
                {
                    status = StatusCodes.Status200OK,
                    message = "Đã đưa thông báo vào hàng đợi gửi lại.",
                    data = result
                });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new
                {
                    status = StatusCodes.Status404NotFound,
                    message = "Không tìm thấy thông báo.",
                    data = (object?)null
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    status = StatusCodes.Status400BadRequest,
                    message = ex.Message,
                    data = (object?)null
                });
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    status = StatusCodes.Status500InternalServerError,
                    message = "Có lỗi xảy ra khi gửi lại thông báo.",
                    data = (object?)null
                });
            }
        }
    }
}