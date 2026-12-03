using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.Business.Notification;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/site-contents")]
public class SiteContentsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _user;
    private readonly IEmailSender _emailSender;

    public SiteContentsController(
        AppDbContext db,
        IRoleService roles,
        ICurrentUserService user,
        IEmailSender emailSender)
    {
        _db = db;
        _roles = roles;
        _user = user;
        _emailSender = emailSender;
    }

    /// <summary>Gửi email thử theo cấu hình SMTP hiện tại (appsettings + cấu hình đã lưu ở admin).</summary>
    [HttpPost("smtp/test")]
    public async Task<IActionResult> TestSmtp([FromBody] SmtpTestRequest request)
    {
        if (!await Can())
            return Forbid();

        var recipient = request?.Email?.Trim();

        if (string.IsNullOrWhiteSpace(recipient))
        {
            return BadRequest(new
            {
                status = 400,
                message = "Vui lòng nhập email nhận thử"
            });
        }

        var result = await _emailSender.SendAsync(
            recipient,
            "Kiểm tra cấu hình SMTP - Areca Hotel",
            "<div style=\"font-family:Arial,sans-serif;font-size:14px;color:#163540\">" +
            "<h3 style=\"margin:0 0 8px\">Cấu hình SMTP hoạt động tốt</h3>" +
            "<p>Đây là email kiểm tra được gửi từ trang quản trị Areca Hotel.</p>" +
            "<p>Thời gian gửi: " + DateTime.Now.ToString("dd/MM/yyyy HH:mm:ss") + "</p>" +
            "</div>");

        if (!result.Success)
        {
            return BadRequest(new
            {
                status = 400,
                message = result.ErrorMessage ?? "Gửi email thất bại"
            });
        }

        return Ok(new
        {
            status = 200,
            message = $"Đã gửi email thử tới {recipient}"
        });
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