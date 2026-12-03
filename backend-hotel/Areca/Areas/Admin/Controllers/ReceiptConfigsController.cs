using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize, ApiController, Route("api/admin/receipt-config")]
public class ReceiptConfigsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;
    public ReceiptConfigsController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser) { _db = db; _roles = roles; _currentUser = currentUser; }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (!await Can("RECEIPT_CONFIGS_VIEW")) return Forbid(); var config = await _db.ReceiptConfigs.AsNoTracking().OrderBy(x => x.Id).FirstOrDefaultAsync();
        if (config == null) { config = new ReceiptConfig { CompanyName = "ARECA RESORT & SPA", InvoicePrefix = "HD", CreatedAt = DateTime.UtcNow }; _db.ReceiptConfigs.Add(config); await _db.SaveChangesAsync(); }
        return Ok(new { status = 200, data = config });
    }

    [HttpPut]
    public async Task<IActionResult> Update(ReceiptConfigRequest request)
    {
        if (!await Can("RECEIPT_CONFIGS_UPDATE")) return Forbid(); var config = await _db.ReceiptConfigs.OrderBy(x => x.Id).FirstOrDefaultAsync();
        if (config == null) { config = new ReceiptConfig { CreatedAt = DateTime.UtcNow }; _db.ReceiptConfigs.Add(config); }
        config.CompanyName = request.CompanyName.Trim(); config.TaxCode = request.TaxCode?.Trim(); config.Address = request.Address?.Trim(); config.Phone = request.Phone?.Trim(); config.Email = request.Email?.Trim(); config.Website = request.Website?.Trim(); config.InvoicePrefix = request.InvoicePrefix.Trim().ToUpper(); config.TaxRate = request.TaxRate; config.LogoUrl = request.LogoUrl?.Trim(); config.FooterMessage = request.FooterMessage?.Trim(); config.SignatureName = request.SignatureName?.Trim(); config.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(); return Ok(new { status = 200, data = config });
    }
    private async Task<bool> Can(string permission) => _currentUser.UserId.HasValue && await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission);
}