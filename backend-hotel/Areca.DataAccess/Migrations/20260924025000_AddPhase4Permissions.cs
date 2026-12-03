using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20260924025000_AddPhase4Permissions")]
public class AddPhase4Permissions : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(@"
INSERT INTO ""PermissionGroups"" (""Code"", ""Name"", ""SortOrder"")
SELECT seed.""Code"", seed.""Name"", seed.""SortOrder""
FROM (VALUES
('BANK_ACCOUNTS', 'Tài khoản ngân hàng', 27),
('HOURLY_ROOM_RATES', 'Giá phòng theo giờ', 28),
('RECEIPT_CONFIGS', 'Cấu hình hóa đơn', 29),
('BREAKFASTS', 'Bữa sáng', 30),
('INVENTORY', 'Quản lý kho', 31)
) AS seed(""Code"", ""Name"", ""SortOrder"")
WHERE NOT EXISTS (
  SELECT 1 FROM ""PermissionGroups"" g WHERE g.""Code"" = seed.""Code""
);

INSERT INTO ""Permissions"" (""Code"", ""Name"", ""PermissionGroupId"", ""SortOrder"")
SELECT seed.""Code"", seed.""Name"", g.""Id"", seed.""SortOrder""
FROM (VALUES
('BANK_ACCOUNTS_VIEW', 'Xem tài khoản ngân hàng', 'BANK_ACCOUNTS', 1),
('BANK_ACCOUNTS_CREATE', 'Thêm tài khoản ngân hàng', 'BANK_ACCOUNTS', 2),
('BANK_ACCOUNTS_UPDATE', 'Sửa tài khoản ngân hàng', 'BANK_ACCOUNTS', 3),
('BANK_ACCOUNTS_DELETE', 'Xóa tài khoản ngân hàng', 'BANK_ACCOUNTS', 4),
('HOURLY_ROOM_RATES_VIEW', 'Xem giá phòng theo giờ', 'HOURLY_ROOM_RATES', 1),
('HOURLY_ROOM_RATES_CREATE', 'Thêm giá phòng theo giờ', 'HOURLY_ROOM_RATES', 2),
('HOURLY_ROOM_RATES_UPDATE', 'Sửa giá phòng theo giờ', 'HOURLY_ROOM_RATES', 3),
('HOURLY_ROOM_RATES_DELETE', 'Xóa giá phòng theo giờ', 'HOURLY_ROOM_RATES', 4),
('RECEIPT_CONFIGS_VIEW', 'Xem cấu hình hóa đơn', 'RECEIPT_CONFIGS', 1),
('RECEIPT_CONFIGS_UPDATE', 'Sửa cấu hình hóa đơn', 'RECEIPT_CONFIGS', 2),
('BREAKFASTS_VIEW', 'Xem bữa sáng', 'BREAKFASTS', 1),
('BREAKFASTS_CREATE', 'Thêm bữa sáng', 'BREAKFASTS', 2),
('BREAKFASTS_UPDATE', 'Sửa bữa sáng', 'BREAKFASTS', 3),
('BREAKFASTS_DELETE', 'Xóa bữa sáng', 'BREAKFASTS', 4),
('INVENTORY_VIEW', 'Xem kho', 'INVENTORY', 1),
('INVENTORY_CREATE', 'Tạo phiếu và mã kho', 'INVENTORY', 2),
('INVENTORY_UPDATE', 'Sửa kho', 'INVENTORY', 3),
('INVENTORY_DELETE', 'Xóa kho', 'INVENTORY', 4),
('INVENTORY_APPROVE', 'Duyệt phiếu kho', 'INVENTORY', 5)
) AS seed(""Code"", ""Name"", ""GroupCode"", ""SortOrder"")
JOIN ""PermissionGroups"" g ON g.""Code"" = seed.""GroupCode""
WHERE NOT EXISTS (
  SELECT 1 FROM ""Permissions"" p WHERE p.""Code"" = seed.""Code""
);

INSERT INTO ""RolePermissions"" (""PermissionId"", ""RoleId"")
SELECT p.""Id"", r.""Id""
FROM ""Permissions"" p
CROSS JOIN ""Roles"" r
WHERE r.""Code"" = 'SUPER_ADMIN'
  AND p.""Code"" IN (
    'BANK_ACCOUNTS_VIEW', 'BANK_ACCOUNTS_CREATE', 'BANK_ACCOUNTS_UPDATE', 'BANK_ACCOUNTS_DELETE',
    'HOURLY_ROOM_RATES_VIEW', 'HOURLY_ROOM_RATES_CREATE', 'HOURLY_ROOM_RATES_UPDATE', 'HOURLY_ROOM_RATES_DELETE',
    'RECEIPT_CONFIGS_VIEW', 'RECEIPT_CONFIGS_UPDATE',
    'BREAKFASTS_VIEW', 'BREAKFASTS_CREATE', 'BREAKFASTS_UPDATE', 'BREAKFASTS_DELETE',
    'INVENTORY_VIEW', 'INVENTORY_CREATE', 'INVENTORY_UPDATE', 'INVENTORY_DELETE', 'INVENTORY_APPROVE'
  )
ON CONFLICT DO NOTHING;
");
    }


    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(@"
DELETE FROM ""RolePermissions""
WHERE ""PermissionId"" IN (
    SELECT ""Id"" FROM ""Permissions""
    WHERE ""Code"" LIKE 'BANK_ACCOUNTS_%'
       OR ""Code"" LIKE 'HOURLY_ROOM_RATES_%'
       OR ""Code"" LIKE 'RECEIPT_CONFIGS_%'
       OR ""Code"" LIKE 'BREAKFASTS_%'
       OR ""Code"" LIKE 'INVENTORY_%'
);
DELETE FROM ""Permissions""
WHERE ""Code"" LIKE 'BANK_ACCOUNTS_%'
   OR ""Code"" LIKE 'HOURLY_ROOM_RATES_%'
   OR ""Code"" LIKE 'RECEIPT_CONFIGS_%'
   OR ""Code"" LIKE 'BREAKFASTS_%'
   OR ""Code"" LIKE 'INVENTORY_%';
DELETE FROM ""PermissionGroups""
WHERE ""Code"" IN ('BANK_ACCOUNTS', 'HOURLY_ROOM_RATES', 'RECEIPT_CONFIGS', 'BREAKFASTS', 'INVENTORY');
");
    }
}