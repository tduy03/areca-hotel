using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PayOS.Models.Webhooks;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Controllers
{
    [AllowAnonymous]
    [ApiController]
    [Route("api/public/bookings")]
    public class PublicBookingsController : ControllerBase
    {
        private readonly IBookingService _bookingService;
        private readonly IPayOSClientProvider _payOSClientProvider;

        public PublicBookingsController(
            IBookingService bookingService,
            IPayOSClientProvider payOSClientProvider)
        {
            _bookingService = bookingService;
            _payOSClientProvider = payOSClientProvider;
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] BookingCreateRequest request)
        {
            try
            {
                request.Channel = string.IsNullOrWhiteSpace(request.Channel) ? "WEBSITE" : request.Channel.Trim();
                var result = await _bookingService.CreateAsync(request);

                return StatusCode(201, new
                {
                    status = 201,
                    message = "Tạo booking thành công",
                    data = result
                });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[CreateBooking ERROR] {ex}");
                return StatusCode(500, new { status = 500, message = ex.Message, detail = ex.ToString() });
            }
        }

        [HttpPost("{id:int}/payment/payos")]
        public async Task<IActionResult> CreatePayOSPayment(int id)
        {
            try
            {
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

        [HttpPost("payment/payos/combined")]
        public async Task<IActionResult> CreateCombinedPayOSPayment([FromBody] BookingCombinedPaymentRequest request)
        {
            try
            {
                var result = await _bookingService.CreateCombinedPayOSPaymentAsync(request.BookingIds);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy booking" });

                return Ok(new
                {
                    status = 200,
                    message = "Tạo link thanh toán PayOS thành công",
                    data = result
                });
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
                var result = await _bookingService.CancelPayOSPaymentAsync(id);

                if (!result)
                    return BadRequest(new { status = 400, message = "Không tìm thấy link thanh toán đang chờ thanh toán" });

                return Ok(new
                {
                    status = 200,
                    message = "Đã hủy thanh toán"
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPost("{id:int}/payment/payos/check")]
        public async Task<IActionResult> CheckPayOSPayment(int id)
        {
            try
            {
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
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpGet("{id:int}/payment/status")]
        public async Task<IActionResult> GetPayOSPaymentStatus(int id)
        {
            try
            {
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
                var result = await _bookingService.GetPayOSPaymentHistoryAsync(id);

                return Ok(new
                {
                    status = 200,
                    message = "Lấy lịch sử thanh toán thành công",
                    data = result
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpPost("payment/payos/webhook")]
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

        [HttpGet("{id:int}/payos-payment/{paymentLinkId:int}")]
        public async Task<IActionResult> GetPayOSPaymentStatusByLink(int id, int paymentLinkId)
        {
            try
            {
                var result = await _bookingService.GetPayOSPaymentStatusAsync(id, paymentLinkId);

                if (result == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy link thanh toán" });

                return Ok(new
                {
                    status = 200,
                    message = "Lấy trạng thái thanh toán thành công",
                    data = result
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }

        [HttpGet("payos-status/{orderCode:long}")]
        public async Task<IActionResult> GetPayOSStatusByOrderCode(long orderCode)
        {
            try
            {
                var paymentLink = await _bookingService.GetPayOSPaymentByOrderCodeAsync(orderCode);

                if (paymentLink == null)
                    return NotFound(new { status = 404, message = "Không tìm thấy link thanh toán" });

                return Ok(new
                {
                    status = 200,
                    message = "Lấy trạng thái thanh toán thành công",
                    data = paymentLink
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra trên server" });
            }
        }
    }
}