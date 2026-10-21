using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VDCD.Business.Helper;
using VDCD.Business.IService;
using VDCD.DataAccess;
using VDCD.Entities.Entities;

namespace VDCD.Areas.Admin.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/site-contents")]
public class SiteContentsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _user;

    public SiteContentsController(
        AppDbContext db,
        IRoleService roles,
        ICurrentUserService user)
    {
        _db = db;
        _roles = roles;
        _user = user;
    }

    [HttpGet("{key}")]
    public async Task<IActionResult> Get(string key)
    {
        if (!await Can())
            return Forbid();

        var data = await _db.SiteContents.FindAsync(key)
                   ?? new SiteContent
                   {
                       Key = key
                   };

        return Ok(new
        {
            status = 200,
            data
        });
    }

    [HttpPut("{key}")]
    public async Task<IActionResult> Put(
        string key,
        [FromBody] SiteContent request)
    {
        if (!await Can())
            return Forbid();

        try
        {
            JsonDocument.Parse(request.Data);
        }
        catch
        {
            return BadRequest(new
            {
                status = 400,
                message = "Dữ liệu phải là JSON hợp lệ"
            });
        }

        var item = await _db.SiteContents.FindAsync(key);

        if (item == null)
        {
            item = new SiteContent
            {
                Key = key,
                Data = request.Data
            };

            _db.SiteContents.Add(item);
        }
        else
        {
            item.Data = request.Data;
            item.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            status = 200,
            data = item
        });
    }

    [HttpDelete("{key}")]
    public async Task<IActionResult> Delete(string key)
    {
        if (!await Can())
            return Forbid();

        var item = await _db.SiteContents.FindAsync(key);

        if (item == null)
            return NotFound();

        _db.SiteContents.Remove(item);

        await _db.SaveChangesAsync();

        return Ok(new
        {
            status = 200
        });
    }

    private async Task<bool> Can()
    {
        return _user.UserId.HasValue
               && await _roles.HasPermissionAsync(
                   _user.UserId.Value,
                   "USERS_UPDATE");
    }
}