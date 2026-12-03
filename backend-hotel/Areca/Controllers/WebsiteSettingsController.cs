using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.DataAccess;

namespace Areca.Controllers;

[ApiController]
[Route("api/public/website-settings")]
public class WebsiteSettingsController : ControllerBase
{
    private readonly AppDbContext _db;

    public WebsiteSettingsController(AppDbContext db)
    {
        _db = db;
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var item = await _db.SiteContents.FindAsync("website");

        if (item == null)
        {
            return Ok(new
            {
                status = 200,
                data = new { }
            });
        }

        try
        {
            return Ok(new
            {
                status = 200,
                data = JsonDocument.Parse(item.Data).RootElement
            });
        }
        catch
        {
            return Ok(new
            {
                status = 200,
                data = new { }
            });
        }
    }

    [AllowAnonymous]
    [HttpGet("{key}")]
    public async Task<IActionResult> GetByKey(string key)
    {
        var item = await _db.SiteContents.FindAsync(key);
        if (item == null) return Ok(new { status = 200, data = new { } });
        try { return Ok(new { status = 200, data = JsonDocument.Parse(item.Data).RootElement }); }
        catch { return Ok(new { status = 200, data = new { } }); }
    }
}
