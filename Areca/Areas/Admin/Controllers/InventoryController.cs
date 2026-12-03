using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Areca.Business.Helper;
using Areca.Business.IService;
using Areca.DataAccess;
using Areca.Entities.DTO.Request;
using Areca.Entities.Entities;

namespace Areca.Areas.Admin.Controllers;

[Authorize, ApiController, Route("api/admin/inventory")]
public class InventoryController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IRoleService _roles;
    private readonly ICurrentUserService _currentUser;
    public InventoryController(AppDbContext db, IRoleService roles, ICurrentUserService currentUser) { _db = db; _roles = roles; _currentUser = currentUser; }

    [HttpGet("products")]
    public async Task<IActionResult> Products([FromQuery] string? keyword)
    {
        if (!await Can("INVENTORY_VIEW")) return Forbid();
        var q = _db.InventoryProducts.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(keyword)) q = q.Where(x => x.Code.Contains(keyword) || x.Name.Contains(keyword));
        return Ok(new { status = 200, data = await q.OrderBy(x => x.Code).ToListAsync() });
    }

    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct(InventoryProductRequest r)
    {
        if (!await Can("INVENTORY_CREATE")) return Forbid();
        var code = r.Code.Trim().ToUpper();
        if (await _db.InventoryProducts.AnyAsync(x => x.Code == code)) return BadRequest(new { message = "Mã vật tư đã tồn tại" });
        var x = new InventoryProduct { Code = code, Name = r.Name.Trim(), Unit = r.Unit.Trim().ToUpper(), UnitPrice = r.UnitPrice, Stock = r.Stock, MinStock = r.MinStock, Status = Status(r.Status), CreatedAt = DateTime.UtcNow };
        _db.InventoryProducts.Add(x); await _db.SaveChangesAsync(); return StatusCode(201, new { status = 201, data = x });
    }

    [HttpPut("products/{id:int}")]
    public async Task<IActionResult> UpdateProduct(int id, InventoryProductRequest r)
    {
        if (!await Can("INVENTORY_UPDATE")) return Forbid();
        var x = await _db.InventoryProducts.FindAsync(id); if (x == null) return NotFound();
        var code = r.Code.Trim().ToUpper(); if (await _db.InventoryProducts.AnyAsync(y => y.Id != id && y.Code == code)) return BadRequest(new { message = "Mã vật tư đã tồn tại" });
        x.Code = code; x.Name = r.Name.Trim(); x.Unit = r.Unit.Trim().ToUpper(); x.UnitPrice = r.UnitPrice; x.MinStock = r.MinStock; x.Status = Status(r.Status); x.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(); return Ok(new { status = 200, data = x });
    }

    [HttpDelete("products/{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        if (!await Can("INVENTORY_DELETE")) return Forbid(); var x = await _db.InventoryProducts.FindAsync(id); if (x == null) return NotFound();
        _db.InventoryProducts.Remove(x); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    [HttpGet("assets")]
    public async Task<IActionResult> Assets([FromQuery] string? keyword)
    {
        if (!await Can("INVENTORY_VIEW")) return Forbid(); var q = _db.InventoryAssets.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(keyword)) q = q.Where(x => x.Code.Contains(keyword) || x.Name.Contains(keyword) || x.SerialNumber != null && x.SerialNumber.Contains(keyword));
        return Ok(new { status = 200, data = await q.OrderBy(x => x.Code).ToListAsync() });
    }
    [HttpPost("assets")]
    public async Task<IActionResult> CreateAsset(InventoryAssetRequest r)
    {
        if (!await Can("INVENTORY_CREATE")) return Forbid(); var code = r.Code.Trim().ToUpper();
        if (await _db.InventoryAssets.AnyAsync(x => x.Code == code)) return BadRequest(new { message = "Mã tài sản đã tồn tại" });
        var x = new InventoryAsset { Code = code, Name = r.Name.Trim(), SerialNumber = r.SerialNumber?.Trim(), Location = r.Location?.Trim(), PurchaseDate = r.PurchaseDate, PurchasePrice = r.PurchasePrice, Condition = r.Condition, Status = r.Status, Note = r.Note?.Trim(), CreatedAt = DateTime.UtcNow };
        _db.InventoryAssets.Add(x); await _db.SaveChangesAsync(); return StatusCode(201, new { status = 201, data = x });
    }
    [HttpPut("assets/{id:int}")]
    public async Task<IActionResult> UpdateAsset(int id, InventoryAssetRequest r)
    {
        if (!await Can("INVENTORY_UPDATE")) return Forbid(); var x = await _db.InventoryAssets.FindAsync(id); if (x == null) return NotFound();
        var code = r.Code.Trim().ToUpper(); if (await _db.InventoryAssets.AnyAsync(y => y.Id != id && y.Code == code)) return BadRequest(new { message = "Mã tài sản đã tồn tại" });
        x.Code = code; x.Name = r.Name.Trim(); x.SerialNumber = r.SerialNumber?.Trim(); x.Location = r.Location?.Trim(); x.PurchaseDate = r.PurchaseDate; x.PurchasePrice = r.PurchasePrice; x.Condition = r.Condition; x.Status = r.Status; x.Note = r.Note?.Trim(); x.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(); return Ok(new { status = 200, data = x });
    }
    [HttpDelete("assets/{id:int}")]
    public async Task<IActionResult> DeleteAsset(int id)
    {
        if (!await Can("INVENTORY_DELETE")) return Forbid(); var x = await _db.InventoryAssets.FindAsync(id); if (x == null) return NotFound();
        _db.InventoryAssets.Remove(x); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }
    [HttpGet("vouchers")]
    public async Task<IActionResult> Vouchers([FromQuery] string? status)
    {
        if (!await Can("INVENTORY_VIEW")) return Forbid(); var q = _db.StockVouchers.AsNoTracking().Include(x => x.Items).ThenInclude(x => x.InventoryProduct).Include(x => x.Items).ThenInclude(x => x.InventoryAsset).AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) q = q.Where(x => x.Status == status.ToUpper());
        return Ok(new { status = 200, data = await q.OrderByDescending(x => x.VoucherDate).ThenByDescending(x => x.Id).ToListAsync() });
    }

    [HttpPost("vouchers")]
    public async Task<IActionResult> CreateVoucher(StockVoucherRequest r)
    {
        if (!await Can("INVENTORY_CREATE")) return Forbid(); var validation = await ValidateVoucher(r); if (validation != null) return BadRequest(new { message = validation });
        var voucher = new StockVoucher { VoucherCode = await NextCode(r.Type), Type = r.Type, Status = "DRAFT", VoucherDate = r.VoucherDate, Supplier = r.Supplier?.Trim(), Department = r.Department?.Trim(), Note = r.Note?.Trim(), CreatedBy = _currentUser.Username, CreatedAt = DateTime.UtcNow };
        foreach (var item in r.Items) voucher.Items.Add(new StockVoucherItem { InventoryProductId = item.InventoryProductId, InventoryAssetId = item.InventoryAssetId, Quantity = item.Quantity, UnitPrice = item.UnitPrice, Note = item.Note?.Trim() });
        _db.StockVouchers.Add(voucher); await _db.SaveChangesAsync(); return StatusCode(201, new { status = 201, data = voucher });
    }

    [HttpPost("vouchers/{id:int}/approve")]
    public async Task<IActionResult> Approve(int id)
    {
        if (!await Can("INVENTORY_APPROVE")) return Forbid(); var voucher = await _db.StockVouchers.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == id); if (voucher == null) return NotFound(); if (voucher.Status != "DRAFT") return BadRequest(new { message = "Chỉ phiếu nháp mới được duyệt" });
        await using var tx = await _db.Database.BeginTransactionAsync();
        foreach (var item in voucher.Items)
        {
            if (item.InventoryProductId.HasValue)
            {
                var product = await _db.InventoryProducts.FirstAsync(x => x.Id == item.InventoryProductId.Value);
                if (voucher.Type == "OUT" && product.Stock < item.Quantity) { await tx.RollbackAsync(); return BadRequest(new { message = $"Không đủ tồn cho {product.Name}" }); }
                product.Stock += voucher.Type == "IN" ? item.Quantity : -item.Quantity; product.UpdatedAt = DateTime.UtcNow;
            }
            else if (item.InventoryAssetId.HasValue)
            {
                var asset = await _db.InventoryAssets.FirstAsync(x => x.Id == item.InventoryAssetId.Value);
                if (voucher.Type == "OUT" && asset.Status != "IN_STOCK") { await tx.RollbackAsync(); return BadRequest(new { message = $"Tài sản {asset.Name} không còn trong kho" }); }
                asset.Status = voucher.Type == "IN" ? "IN_STOCK" : "IN_USE"; asset.UpdatedAt = DateTime.UtcNow;
            }
        }
        voucher.Status = "APPROVED"; voucher.ApprovedByAt = DateTime.UtcNow; voucher.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync(); await tx.CommitAsync(); return Ok(new { status = 200, data = voucher });
    }

    [HttpPost("vouchers/{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        if (!await Can("INVENTORY_APPROVE")) return Forbid(); var x = await _db.StockVouchers.FindAsync(id); if (x == null) return NotFound();
        if (x.Status == "APPROVED") return BadRequest(new { message = "Phiếu đã duyệt, không thể hủy trực tiếp" });
        x.Status = "CANCELLED"; x.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }
    [HttpDelete("vouchers/{id:int}")]
    public async Task<IActionResult> DeleteVoucher(int id)
    {
        if (!await Can("INVENTORY_DELETE")) return Forbid(); var x = await _db.StockVouchers.FindAsync(id); if (x == null) return NotFound();
        if (x.Status != "DRAFT") return BadRequest(new { message = "Chỉ phiếu nháp mới được xóa" });
        _db.StockVouchers.Remove(x); await _db.SaveChangesAsync(); return Ok(new { status = 200 });
    }

    private async Task<string?> ValidateVoucher(StockVoucherRequest r)
    {
        if (r.Items.Count == 0) return "Phiếu phải có ít nhất một mục";
        foreach (var item in r.Items)
        {
            if (item.InventoryProductId.HasValue == item.InventoryAssetId.HasValue) return "Mỗi mục phải chọn sản phẩm hoặc tài sản";
            if (item.InventoryProductId.HasValue && !await _db.InventoryProducts.AnyAsync(x => x.Id == item.InventoryProductId && x.Status == "ACTIVE")) return "Sản phẩm không tồn tại hoặc đã ngừng hoạt động";
            if (item.InventoryAssetId.HasValue && !await _db.InventoryAssets.AnyAsync(x => x.Id == item.InventoryAssetId)) return "Tài sản không tồn tại";
            if (item.InventoryAssetId.HasValue && await _db.StockVoucherItems.AnyAsync(x => x.InventoryAssetId == item.InventoryAssetId)) return "Mỗi tài sản chỉ có thể xuất một lần";
        }
        return null;
    }
    private async Task<string> NextCode(string type)
    {
        var prefix = type == "IN" ? "PN" : "PX"; var count = await _db.StockVouchers.CountAsync(x => x.VoucherCode.StartsWith(prefix));
        return $"{prefix}{DateTime.UtcNow:yyyyMMdd}{count + 1:0000}";
    }
    private static string Status(string value) => value.Equals("ACTIVE", StringComparison.OrdinalIgnoreCase) ? "ACTIVE" : "INACTIVE";
    private async Task<bool> Can(string permission) => _currentUser.UserId.HasValue && await _roles.HasPermissionAsync(_currentUser.UserId.Value, permission);
}

