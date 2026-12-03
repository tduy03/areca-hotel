using Microsoft.AspNetCore.Mvc;
using Areca.Business.IService;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;

namespace Areca.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("api/admin/customers")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly ICustomerService _customerService;

        public CustomersController(ICustomerService customerService)
        {
            _customerService = customerService;
        }

        [HttpGet]
        public async Task<IActionResult> GetList([FromQuery] CustomerFilterRequest filter)
        {
            var result = await _customerService.GetListAsync(filter);
            return Ok(new { status = 200, data = result });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var customer = await _customerService.GetByIdAsync(id);
            if (customer == null)
                return NotFound(new { status = 404, message = "Không tìm thấy khách hàng" });

            return Ok(new { status = 200, data = customer });
        }

        [HttpGet("{id}/bookings")]
        public async Task<IActionResult> GetBookings(int id)
        {
            var bookings = await _customerService.GetBookingsAsync(id);
            return Ok(new { status = 200, data = bookings });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CustomerCreateRequest request)
        {
            var customer = await _customerService.CreateAsync(request);
            return Ok(new { status = 201, data = customer, message = "Tạo khách hàng thành công" });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CustomerUpdateRequest request)
        {
            try
            {
                var customer = await _customerService.UpdateAsync(id, request);
                return Ok(new { status = 200, data = customer, message = "Cập nhật khách hàng thành công" });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { status = 404, message = "Không tìm thấy khách hàng" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _customerService.DeleteAsync(id);
            if (!result)
                return NotFound(new { status = 404, message = "Không tìm thấy khách hàng" });

            return Ok(new { status = 200, message = "Xóa khách hàng thành công" });
        }

        [HttpPost("find-or-create")]
        public async Task<IActionResult> FindOrCreate([FromBody] FindOrCreateRequest request)
        {
            var customer = await _customerService.FindOrCreateAsync(request.Email, request.Phone);
            if (customer == null)
                return NotFound(new { status = 404, message = "Không tìm thấy khách hàng" });

            return Ok(new { status = 200, data = customer });
        }
    }

    public class FindOrCreateRequest
    {
        public string? Email { get; set; }
        public string? Phone { get; set; }
    }
}