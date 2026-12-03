using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.DataAccess;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/content")]
public class ContentManagementController : ControllerBase
{
    private readonly AppDbContext _db;

    public ContentManagementController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("services")]
    public async Task<IActionResult> GetServices()
    {
        return Ok(new
        {
            status = 200,
            data = await _db.Services.OrderBy(x => x.SortOrder).ToListAsync()
        });
    }

    [HttpPost("services")]
    public async Task<IActionResult> CreateService(Service service)
    {
        service.Id = 0;
        service.UpdatedAt = DateTime.UtcNow;
        _db.Services.Add(service);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = service });
    }

    [HttpPut("services/{id:int}")]
    public async Task<IActionResult> UpdateService(int id, Service service)
    {
        if (id != service.Id) return BadRequest();
        service.UpdatedAt = DateTime.UtcNow;
        _db.Services.Update(service);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = service });
    }

    [HttpDelete("services/{id:int}")]
    public async Task<IActionResult> DeleteService(int id)
    {
        var service = await _db.Services.FindAsync(id);
        if (service == null) return NotFound();
        _db.Services.Remove(service);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200 });
    }

    [HttpGet("about")]
    public async Task<IActionResult> GetAbout()
    {
        return Ok(new
        {
            status = 200,
            data = await _db.AboutContents.OrderBy(x => x.SortOrder).ToListAsync()
        });
    }

    [HttpPost("about")]
    public async Task<IActionResult> CreateAbout(AboutContent content)
    {
        content.Id = 0;
        content.UpdatedAt = DateTime.UtcNow;
        _db.AboutContents.Add(content);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = content });
    }

    [HttpPut("about/{id:int}")]
    public async Task<IActionResult> UpdateAbout(int id, AboutContent content)
    {
        if (id != content.Id) return BadRequest();
        content.UpdatedAt = DateTime.UtcNow;
        _db.AboutContents.Update(content);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = content });
    }

    [HttpDelete("about/{id:int}")]
    public async Task<IActionResult> DeleteAbout(int id)
    {
        var content = await _db.AboutContents.FindAsync(id);
        if (content == null) return NotFound();
        _db.AboutContents.Remove(content);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200 });
    }

    [HttpGet("media")]
    public async Task<IActionResult> GetMedia()
    {
        return Ok(new
        {
            status = 200,
            data = await _db.MediaAssets.OrderBy(x => x.SortOrder).ToListAsync()
        });
    }

    [HttpPost("media")]
    public async Task<IActionResult> CreateMedia(MediaAsset media)
    {
        media.Id = 0;
        media.CreatedAt = DateTime.UtcNow;
        _db.MediaAssets.Add(media);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = media });
    }

    [HttpPut("media/{id:int}")]
    public async Task<IActionResult> UpdateMedia(int id, MediaAsset media)
    {
        if (id != media.Id) return BadRequest();
        _db.MediaAssets.Update(media);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200, data = media });
    }

    [HttpDelete("media/{id:int}")]
    public async Task<IActionResult> DeleteMedia(int id)
    {
        var media = await _db.MediaAssets.FindAsync(id);
        if (media == null) return NotFound();
        _db.MediaAssets.Remove(media);
        await _db.SaveChangesAsync();
        return Ok(new { status = 200 });
    }
}
