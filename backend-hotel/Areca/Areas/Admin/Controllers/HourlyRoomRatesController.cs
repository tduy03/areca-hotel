using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize, ApiController]
public class HourlyRoomRatesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;
    public HourlyRoomRatesController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser) { _db = db; _roles = roles; _currentUser = currentUser; }

    [HttpGet("api/admin/hourly-room-rates")]
    public async Task<IActionResult> GetAll([FromQuery] int? roomTypeId)
    {
        if (!await Can("HOURLY_ROOM_RATES_VIEW")) return Forbid(); var query = _db.HourlyRoomRates.AsNoTracking().Include(x => x.RoomType).AsQueryable();
        if (roomTypeId.HasValue) query = query.Where(x => x.RoomTypeId == roomTypeId);
        return Ok(new { status = 200, data = await query.OrderBy(x => x.RoomType!.Code).ThenBy(x => x.StartHour).ToListAsync() });
    }

    [HttpPost("api/admin/hourly-room-rates")]
    public async Task<IActionResult> Create(HourlyRoomRateRequest request)
    {
        if (!await Can("HOURLY_ROOM_RATES_CREATE")) return Forbid();
        var error = await Validate(request, 0); if (error != null) return BadRequest(new { message = error });
        var item = Map(new HourlyRoomRate(), request); _db.HourlyRoomRates.Add(item); await _db.SaveChangesAsync(); return StatusCode(201, new { status = 201, data = item });
    }

    [HttpPut("api/admin/hourly-room-rates/{id:int}")]
    public async Task<IActionResult> Update(int id, HourlyRoomRateRequest request)
    {
        if (!await Can("HOURLY_ROOM_RATES_UPDATE")) return Forbid(); var item = await _db.HourlyRoomRates.FindAsync(id); if (item == null) return NotFound();
        var error = await Validate(request, id); if (error != null) return BadRequest(new { message = error });
        Map(item, request); item.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync(); return Ok(new { status = 200, data = item });
    }

    [HttpDelete("api/admin/hourly-room-rates/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!await Can("HOURLY_ROOM_RATES_DELETE")) return Forbid(); var item = await _db.HourlyRoomRates.FindAsync(id); if (item == null) return NotFound();
        _db.HourlyRoomRates.Remove(item); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    private async Task<string?> Validate(HourlyRoomRateRequest request, int id)
    {
        if (request.EndHour <= request.StartHour) return "Giờ kết thúc phải lớn hơn giờ bắt đầu";
        if (!await _db.RoomTypes.AnyAsync(x => x.Id == request.RoomTypeId)) return "Không tìm thấy hạng phòng";
        if (await _db.HourlyRoomRates.AnyAsync(x => x.Id != id && x.RoomTypeId == request.RoomTypeId && x.Status == "ACTIVE" && request.StartHour < x.EndHour && request.EndHour > x.StartHour)) return "Khung giờ bị trùng với bảng giá hiện có";
        return null;
    }
    private static HourlyRoomRate Map(HourlyRoomRate item, HourlyRoomRateRequest request) { item.RoomTypeId = request.RoomTypeId; item.Name = request.Name.Trim(); item.StartHour = request.StartHour; item.EndHour = request.EndHour; item.Price = request.Price; item.Status = request.Status.Equals("ACTIVE", StringComparison.OrdinalIgnoreCase) ? "ACTIVE" : "INACTIVE"; if (item.Id == 0) item.CreatedAt = DateTime.UtcNow; return item; }
    private async Task<bool> Can(string permission) => _currentUser.UserId.HasValue && await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission);
}