using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PayOS.Models.Webhooks;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;

namespace Areca.Areas.Admin.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly IBookingService _bookingService;
        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;
        private readonly IPayOSClientProvider _payOSClientProvider;

        public BookingsController(
            IBookingService bookingService,
            IRoleService roleService,
            ICurrentUserService currentUser,
            IPayOSClientProvider payOSClientProvider)
        {
            _bookingService = bookingService;
            _roleService = roleService;
            _currentUser = currentUser;
            _payOSClientProvider = payOSClientProvider;
        }

        [HttpGet]
        public async Task<IActionResult> GetList([FromQuery] BookingFilterRequest filter)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.GetListAsync(filter);
                return Ok(new
                {
                    status = 200,
                    message = "Lấy danh sách booking thành công",
                    data = result
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { status = 500, message = ex.Message });
            }
        }

        [HttpPost("price-preview")]
        public async Task<IActionResult> PreviewPrice([FromBody] BookingPricePreviewRequest request)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.PreviewPriceAsync(request);
                return Ok(new
                {
                    status = 200,
                    message = "Tính giá booking thành công",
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
            catch (Exception ex)
            {
                return StatusCode(500, new { status = 500, message = ex.Message });
            }
        }

        [HttpPost("{id:int}/confirm")]
        public async Task<IActionResult> Confirm(int id, [FromBody] BookingConfirmRequest? request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.ConfirmAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Xác nhận booking thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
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

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] BookingUpdateRequest request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.UpdateAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Cập nhật booking thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                await _bookingService.DeleteAsync(id);
                return new
                {
                    status = 200,
                    message = "Xóa booking thành công"
                };
            }, "CALENDAR_BOOKING_UPDATE");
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

        [HttpPost("{id:int}/payment/payos")]
        public async Task<IActionResult> CreatePayOSPayment(int id)
        {
            try
            {
                await Demand("CALENDAR_BOOKING_CREATE");
                var result = await _bookingService.CreatePayOSPaymentAsync(id);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy booking" });

                return Ok(new
                {
                    status = 200,
                    message = "Tạo link thanh toán PayOS thành công",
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

        [HttpPost("{id:int}/payment/payos/cancel")]
        public async Task<IActionResult> CancelPayOSPayment(int id)
        {
            try
            {
                await Demand("CALENDAR_BOOKING_CANCEL");
                var result = await _bookingService.CancelPayOSPaymentAsync(id);

                if (!result)
                    return BadRequest(new { status = 400, message = "Không tìm thấy link thanh toán đang chờ thanh toán" });

                return Ok(new
                {
                    status = 200,
                    message = "Đã hủy thanh toán"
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

        [HttpPost("payment/payos/webhook")]
        [AllowAnonymous]
        public async Task<IActionResult> PayOSWebhook([FromBody] Webhook webhook)
        {
            try
            {
                var payOS = await _payOSClientProvider.GetClientAsync();
                var verifiedData = await payOS.Webhooks.VerifyAsync(webhook);

                await _bookingService.ProcessPayOSWebhookAsync(verifiedData);

                return Ok(new { code = "00", desc = "success" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"PayOS Webhook Error: {ex}");

                return Ok(new { code = "00", desc = "success" });
            }
        }

        [HttpGet("{id:int}/payment/status")]
        public async Task<IActionResult> GetPayOSPaymentStatus(int id)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.GetPayOSPaymentStatusAsync(id);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy link thanh toán" });

                return Ok(new
                {
                    status = 200,
                    message = result.IsPaid ? "Thanh toán thành công" : "Booking chưa được thanh toán",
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

        [HttpGet("{id:int}/payment/history")]
        public async Task<IActionResult> GetPayOSPaymentHistory(int id)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.GetPayOSPaymentHistoryAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy lịch sử thanh toán thành công",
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

        /// <summary>Ghi nhận thanh toán tại quầy (tiền mặt / chuyển khoản / POS).</summary>
        [HttpPost("{id:int}/payment/record")]
        public async Task<IActionResult> RecordPayment(int id, [FromBody] PaymentRecordRequest request)
        {
            return await ExecuteUpdateAsync(async () =>
            {
                var result = await _bookingService.RecordPaymentAsync(id, request);
                return new
                {
                    status = 200,
                    message = "Ghi nhận thanh toán thành công",
                    data = result
                };
            }, "CALENDAR_BOOKING_UPDATE");
        }

        /// <summary>Lịch sử thanh toán tại quầy của 1 booking.</summary>
        [HttpGet("{id:int}/payments")]
        public async Task<IActionResult> GetPayments(int id)
        {
            try
            {
                await Demand("CALENDAR_VIEW");
                var result = await _bookingService.GetPaymentsAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy lịch sử thanh toán thành công",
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