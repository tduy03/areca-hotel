using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.Helper;
using Areca.Business.IService;

namespace Areca.Areas.Admin.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class CalendarController : ControllerBase
    {
        private readonly ICalendarService _calendarService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;

        public CalendarController(
            ICalendarService calendarService,
            IRoleService roleService,
            ICurrentUserService currentUser)
        {
            _calendarService = calendarService;
            _roleService = roleService;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<IActionResult> Get(DateTime startDate, DateTime endDate)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _calendarService.GetCalendarAsync(startDate, endDate);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy calendar phòng thành công",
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