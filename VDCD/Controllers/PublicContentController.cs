using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VDCD.DataAccess;

namespace VDCD.Controllers;

[ApiController]
[Route("api/public")]
public class PublicContentController : ControllerBase
{
    private readonly AppDbContext _db;

    public PublicContentController(AppDbContext db)
    {
        _db = db;
    }

    [AllowAnonymous]
    [HttpGet("services")]
    public async Task<IActionResult> Services()
    {
        var data = await _db.Services
            .Where(x => x.IsPublished)
            .OrderBy(x => x.SortOrder)
            .ToListAsync();

        return Ok(new
        {
            status = 200,
            data
        });
    }

    [AllowAnonymous]
    [HttpGet("about")]
    public async Task<IActionResult> About()
    {
        var data = await _db.AboutContents
            .Where(x => x.IsPublished)
            .OrderBy(x => x.SortOrder)
            .ToListAsync();

        return Ok(new
        {
            status = 200,
            data
        });
    }

    [AllowAnonymous]
    [HttpGet("media")]
    public async Task<IActionResult> Media()
    {
        var data = await _db.MediaAssets
            .OrderBy(x => x.SortOrder)
            .ThenByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(new
        {
            status = 200,
            data
        });
    }
}