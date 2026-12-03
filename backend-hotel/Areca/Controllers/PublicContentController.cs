using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.DTO.Response;
using Areca.Entities.Entities;

namespace Areca.Controllers;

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

    [AllowAnonymous]
    [HttpGet("site-contents/{key}")]
    public async Task<IActionResult> SiteContent(string key)
    {
        var content = await _db.SiteContents
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Key == key);

        return Ok(new
        {
            status = 200,
            data = content?.Data ?? "{}"
        });
    }

    [AllowAnonymous]
    [HttpGet("additional-services")]
    public async Task<IActionResult> AdditionalServices()
    {
        var data = await _db.AdditionalServices
            .AsNoTracking()
            .Where(item => item.Status == "ACTIVE")
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Name)
            .ToListAsync();
        return Ok(new { status = 200, data });
    }

    [AllowAnonymous]
    [HttpGet("news/{postId}/comments")]
    public async Task<IActionResult> NewsComments(string postId)
    {
        var item = await _db.SiteContents
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Key == $"news-comments-{postId}");

        return Ok(new
        {
            status = 200,
            data = item?.Data ?? "[]"
        });
    }

    [AllowAnonymous]
    [HttpPost("news/{postId}/comments")]
    public async Task<IActionResult> AddNewsComment(
        string postId,
        [FromBody] NewsCommentRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.Comment))
        {
            return BadRequest(new
            {
                message = "Vui lòng nhập họ tên và nội dung bình luận."
            });
        }

        var key = $"news-comments-{postId}";

        var item = await _db.SiteContents.FindAsync(key);

        var comments = item == null
            ? new List<NewsComment>()
            : JsonSerializer.Deserialize<List<NewsComment>>(item.Data)
              ?? new List<NewsComment>();

        var comment = new NewsComment
        {
            Id = Guid.NewGuid().ToString("N"),
            Name = request.Name.Trim(),
            Email = request.Email?.Trim(),
            Comment = request.Comment.Trim(),
            Date = DateTime.UtcNow
                .AddHours(7)
                .ToString("dd/MM/yyyy HH:mm")
        };

        comments.Insert(0, comment);

        var data = JsonSerializer.Serialize(comments);

        if (item == null)
        {
            item = new SiteContent
            {
                Key = key,
                Data = data
            };

            _db.SiteContents.Add(item);
        }
        else
        {
            item.Data = data;
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            status = 200,
            data = comment
        });
    }
}

