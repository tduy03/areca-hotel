using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize, ApiController, Route("api/admin/bank-accounts")]
public class BankAccountsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;
    public BankAccountsController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser) { _db = db; _roles = roles; _currentUser = currentUser; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status)
    {
        if (!await Can("BANK_ACCOUNTS_VIEW")) return Forbid();
        var query = _db.BankAccounts.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status.ToUpper());
        return Ok(new { status = 200, data = await query.OrderByDescending(x => x.IsDefault).ThenBy(x => x.SortOrder).ThenBy(x => x.BankName).ToListAsync() });
    }

    [HttpPost]
    public async Task<IActionResult> Create(BankAccountRequest request)
    {
        if (!await Can("BANK_ACCOUNTS_CREATE")) return Forbid();
        if (await _db.BankAccounts.AnyAsync(x => x.AccountNumber == request.AccountNumber.Trim())) return BadRequest(new { message = "Số tài khoản đã tồn tại" });
        var item = new BankAccount { BankName = request.BankName.Trim(), BranchName = request.BranchName?.Trim(), AccountNumber = request.AccountNumber.Trim(), AccountHolderName = request.AccountHolderName.Trim(), BankCode = request.BankCode?.Trim(), SwiftCode = request.SwiftCode?.Trim(), IsDefault = request.IsDefault, Status = Normalize(request.Status), SortOrder = request.SortOrder, CreatedAt = DateTime.UtcNow };
        await SetDefault(item);
        _db.BankAccounts.Add(item); await _db.SaveChangesAsync();
        return StatusCode(201, new { status = 201, data = item });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, BankAccountRequest request)
    {
        if (!await Can("BANK_ACCOUNTS_UPDATE")) return Forbid();
        var item = await _db.BankAccounts.FindAsync(id); if (item == null) return NotFound();
        if (await _db.BankAccounts.AnyAsync(x => x.Id != id && x.AccountNumber == request.AccountNumber.Trim())) return BadRequest(new { message = "Số tài khoản đã tồn tại" });
        item.BankName = request.BankName.Trim(); item.BranchName = request.BranchName?.Trim(); item.AccountNumber = request.AccountNumber.Trim(); item.AccountHolderName = request.AccountHolderName.Trim(); item.BankCode = request.BankCode?.Trim(); item.SwiftCode = request.SwiftCode?.Trim(); item.IsDefault = request.IsDefault; item.Status = Normalize(request.Status); item.SortOrder = request.SortOrder; item.UpdatedAt = DateTime.UtcNow;
        await SetDefault(item); await _db.SaveChangesAsync(); return Ok(new { status = 200, data = item });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!await Can("BANK_ACCOUNTS_DELETE")) return Forbid();
        var item = await _db.BankAccounts.FindAsync(id); if (item == null) return NotFound();
        if (item.IsDefault) return BadRequest(new { message = "Không thể xóa tài khoản mặc định" });
        _db.BankAccounts.Remove(item); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    private async Task SetDefault(BankAccount item)
    {
        if (!item.IsDefault || item.Status != "ACTIVE") return;
        await _db.BankAccounts.Where(x => x.Id != item.Id).ExecuteUpdateAsync(s => s.SetProperty(x => x.IsDefault, false));
    }
    private static string Normalize(string value) => value.Equals("ACTIVE", StringComparison.OrdinalIgnoreCase) ? "ACTIVE" : "INACTIVE";
    private async Task<bool> Can(string permission) => _currentUser.UserId.HasValue && await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission);
}