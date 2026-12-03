using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20260922090000_AddAdditionalServices")]
public partial class AddAdditionalServices : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "AdditionalServices",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false).Annotation("Npgsql:ValueGenerationStrategy", "IdentityByDefaultColumn"),
                Code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Description = table.Column<string>(type: "text", nullable: true),
                Price = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                SortOrder = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table => table.PrimaryKey("PK_AdditionalServices", x => x.Id));
        migrationBuilder.CreateIndex(name: "IX_AdditionalServices_Code", table: "AdditionalServices", column: "Code", unique: true);
        migrationBuilder.Sql(@"
            INSERT INTO ""AdditionalServices"" (""Id"", ""Code"", ""Name"", ""Description"", ""Price"", ""Status"", ""SortOrder"", ""CreatedAt"") VALUES
            (1, 'SHUTTLE', 'Đưa đón sân bay khứ hồi', 'Xe Limousine đưa đón tận nơi 2 chiều an toàn, tiện nghi', 350000, 'ACTIVE', 1, TIMESTAMPTZ '2026-09-22 00:00:00+00'),
            (2, 'BBQ', 'Tiệc tối BBQ bên hồ', 'Bữa tối lãng mạn hải sản và thịt nướng bên hồ bơi resort', 600000, 'ACTIVE', 2, TIMESTAMPTZ '2026-09-22 00:00:00+00'),
            (3, 'SPA', 'Gói Spa thảo mộc 60 phút', 'Thư giãn toàn thân với tinh dầu thiên nhiên', 450000, 'ACTIVE', 3, TIMESTAMPTZ '2026-09-22 00:00:00+00'),
            (4, 'INSURANCE', 'Bảo hiểm du lịch nghỉ dưỡng', 'Bảo vệ quyền lợi chuyến đi lên tới 200.000.000đ', 120000, 'ACTIVE', 4, TIMESTAMPTZ '2026-09-22 00:00:00+00');
        ");
        migrationBuilder.Sql(@"
            SELECT setval(
                pg_get_serial_sequence('""AdditionalServices""', 'Id'),
                (SELECT MAX(""Id"") FROM ""AdditionalServices"")
            );
        ");
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable(name: "AdditionalServices");
}
