using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/additional-services")]
public class AdditionalServicesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;

    public AdditionalServicesController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser)
    { _db = db; _roles = roles; _currentUser = currentUser; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? keyword, [FromQuery] string? status)
    {
        await Demand("AMENITIES_VIEW");
        var query = _db.AdditionalServices.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(keyword)) query = query.Where(x => x.Code.Contains(keyword) || x.Name.Contains(keyword));
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status.ToUpper());
        return Ok(new { status = 200, data = await query.OrderBy(x => x.SortOrder).ThenBy(x => x.Name).ToListAsync() });
    }

    [HttpPost]
    public async Task<IActionResult> Create(AdditionalServiceRequest request)
    {
        await Demand("AMENITIES_CREATE");
        var code = request.Code.Trim().ToUpper();
        if (await _db.AdditionalServices.AnyAsync(x => x.Code == code)) return BadRequest(new { message = "Mã dịch vụ đã tồn tại" });
        var item = new AdditionalService { Code = code, Name = request.Name.Trim(), Description = request.Description?.Trim(), Price = request.Price, Status = Status(request.Status), SortOrder = request.SortOrder, CreatedAt = DateTime.UtcNow };
        _db.AdditionalServices.Add(item); await _db.SaveChangesAsync();
        return StatusCode(201, new { status = 201, data = item });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, AdditionalServiceRequest request)
    {
        await Demand("AMENITIES_UPDATE");
        var item = await _db.AdditionalServices.FindAsync(id);
        if (item == null) return NotFound(new { message = "Không tìm thấy dịch vụ" });
        var code = request.Code.Trim().ToUpper();
        if (await _db.AdditionalServices.AnyAsync(x => x.Id != id && x.Code == code)) return BadRequest(new { message = "Mã dịch vụ đã tồn tại" });
        item.Code = code; item.Name = request.Name.Trim(); item.Description = request.Description?.Trim(); item.Price = request.Price; item.Status = Status(request.Status); item.SortOrder = request.SortOrder; item.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(); return Ok(new { status = 200, data = item });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await Demand("AMENITIES_DELETE");
        var item = await _db.AdditionalServices.FindAsync(id);
        if (item == null) return NotFound(new { message = "Không tìm thấy dịch vụ" });
        _db.AdditionalServices.Remove(item); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    private static string Status(string? value) => string.Equals(value, "ACTIVE", StringComparison.OrdinalIgnoreCase) ? "ACTIVE" : "INACTIVE";
    private async Task Demand(string permission) { if (!_currentUser.UserId.HasValue || !await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission)) throw new UnauthorizedAccessException(); }
}
