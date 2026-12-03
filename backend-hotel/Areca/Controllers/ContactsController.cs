using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.DataAccess;
using Areca.Entities.Entities;

namespace Areca.Controllers;

[ApiController]
[Route("api")]
public class ContactsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ContactsController(AppDbContext db)
    {
        _db = db;
    }

    [AllowAnonymous]
    [HttpPost("public/contacts")]
    public async Task<IActionResult> Create([FromBody] ContactInquiry input)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        input.Id = 0;
        input.Status = "NEW";
        input.CreatedAt = DateTime.UtcNow;

        _db.ContactInquiries.Add(input);

        await _db.SaveChangesAsync();

        return Ok(new
        {
            status = 200,
            data = new
            {
                input.Id
            }
        });
    }

    [Authorize]
    [HttpGet("admin/contacts")]
    public async Task<IActionResult> List()
    {
        var data = await _db.ContactInquiries
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(new
        {
            status = 200,
            data
        });
    }

    [Authorize]
    [HttpPut("admin/contacts/{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(
        int id,
        [FromBody] ContactStatusRequest request)
    {
        var item = await _db.ContactInquiries.FindAsync(id);

        if (item == null)
            return NotFound();

        if (request.Status is not ("NEW" or "VIEWED" or "REPLIED"))
        {
            return BadRequest(new
            {
                message = "Trạng thái không hợp lệ"
            });
        }

        item.Status = request.Status;

        await _db.SaveChangesAsync();

        return Ok(new
        {
            status = 200,
            data = item
        });
    }
}

public class ContactStatusRequest
{
    public string Status { get; set; } = string.Empty;
}