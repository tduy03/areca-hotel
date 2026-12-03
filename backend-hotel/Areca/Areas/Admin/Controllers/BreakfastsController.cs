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
public class BreakfastsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;
    public BreakfastsController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser) { _db = db; _roles = roles; _currentUser = currentUser; }
    [AllowAnonymous]
    [HttpGet("api/admin/room-types/options")]
    public async Task<IActionResult> Options()
    {
        return Ok(new { status = 200, data = await _db.RoomTypes.AsNoTracking().Where(x => x.Status == "ACTIVE").OrderBy(x => x.Code).Select(x => new { x.Id, x.Code, x.Name }).ToListAsync() });
    }


    [HttpGet("api/admin/breakfasts")]
    public async Task<IActionResult> GetAll([FromQuery] int? roomTypeId, [FromQuery] string? status)
    {
        if (!await Can("BREAKFASTS_VIEW")) return Forbid();
        var query = from b in _db.Breakfasts.AsNoTracking() join rb in _db.RoomTypeBreakfasts.AsNoTracking() on b.Id equals rb.BreakfastId into links where !roomTypeId.HasValue || links.Any(x => x.RoomTypeId == roomTypeId) select b;
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status.ToUpper());
        return Ok(new { status = 200, data = await query.OrderBy(x => x.SortOrder).ThenBy(x => x.Name).ToListAsync() });
    }

    [HttpGet("api/admin/room-types/{roomTypeId:int}/breakfasts")]
    public async Task<IActionResult> GetByRoomType(int roomTypeId)
    {
        if (!await Can("BREAKFASTS_VIEW")) return Forbid();
        return Ok(new { status = 200, data = await _db.RoomTypeBreakfasts.AsNoTracking().Include(x => x.Breakfast).Where(x => x.RoomTypeId == roomTypeId).ToListAsync() });
    }

    [HttpPost("api/admin/breakfasts")]
    public async Task<IActionResult> Create(BreakfastRequest request)
    {
        if (!await Can("BREAKFASTS_CREATE")) return Forbid();
        var code = request.Code.Trim().ToUpper(); if (await _db.Breakfasts.AnyAsync(x => x.Code == code)) return BadRequest(new { message = "Mã bữa sáng đã tồn tại" });
        var item = new Breakfast { Code = code, Name = request.Name.Trim(), Description = request.Description?.Trim(), Price = request.Price, Status = Normalize(request.Status), SortOrder = request.SortOrder, CreatedAt = DateTime.UtcNow };
        _db.Breakfasts.Add(item); await _db.SaveChangesAsync(); return StatusCode(201, new { status = 201, data = item });
    }

    [HttpPut("api/admin/breakfasts/{id:int}")]
    public async Task<IActionResult> Update(int id, BreakfastRequest request)
    {
        if (!await Can("BREAKFASTS_UPDATE")) return Forbid(); var item = await _db.Breakfasts.FindAsync(id); if (item == null) return NotFound();
        var code = request.Code.Trim().ToUpper(); if (await _db.Breakfasts.AnyAsync(x => x.Id != id && x.Code == code)) return BadRequest(new { message = "Mã bữa sáng đã tồn tại" });
        item.Code = code; item.Name = request.Name.Trim(); item.Description = request.Description?.Trim(); item.Price = request.Price; item.Status = Normalize(request.Status); item.SortOrder = request.SortOrder; item.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync(); return Ok(new { status = 200, data = item });
    }

    [HttpDelete("api/admin/breakfasts/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!await Can("BREAKFASTS_DELETE")) return Forbid(); var item = await _db.Breakfasts.FindAsync(id); if (item == null) return NotFound();
        _db.Breakfasts.Remove(item); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    [HttpPut("api/admin/room-types/{roomTypeId:int}/breakfasts/{breakfastId:int}")]
    public async Task<IActionResult> Assign(int roomTypeId, int breakfastId, RoomTypeBreakfastRequest request)
    {
        if (!await Can("BREAKFASTS_UPDATE")) return Forbid(); if (!await _db.RoomTypes.AnyAsync(x => x.Id == roomTypeId) || !await _db.Breakfasts.AnyAsync(x => x.Id == breakfastId)) return NotFound();
        var link = await _db.RoomTypeBreakfasts.FindAsync(roomTypeId, breakfastId);
        if (link == null) { link = new RoomTypeBreakfast { RoomTypeId = roomTypeId, BreakfastId = breakfastId }; _db.RoomTypeBreakfasts.Add(link); }
        link.PriceOverride = request.PriceOverride; link.IsIncluded = request.IsIncluded; await _db.SaveChangesAsync(); return Ok(new { status = 200, data = link });
    }

    [HttpDelete("api/admin/room-types/{roomTypeId:int}/breakfasts/{breakfastId:int}")]
    public async Task<IActionResult> Unassign(int roomTypeId, int breakfastId)
    {
        if (!await Can("BREAKFASTS_UPDATE")) return Forbid(); var link = await _db.RoomTypeBreakfasts.FindAsync(roomTypeId, breakfastId); if (link == null) return NotFound();
        _db.RoomTypeBreakfasts.Remove(link); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    private static string Normalize(string value) => value.Equals("ACTIVE", StringComparison.OrdinalIgnoreCase) ? "ACTIVE" : "INACTIVE";
    private async Task<bool> Can(string permission) => _currentUser.UserId.HasValue && await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission);
}