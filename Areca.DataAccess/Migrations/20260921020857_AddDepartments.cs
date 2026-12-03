using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddDepartments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Departments",
                columns: table => new
                {
                    Id = table.Column<int>(
                        type: "integer",
                        nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            Npgsql.EntityFrameworkCore.PostgreSQL.Metadata.NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),

                    Code = table.Column<string>(
                        type: "character varying(50)",
                        maxLength: 50,
                        nullable: false),

                    Name = table.Column<string>(
                        type: "character varying(200)",
                        maxLength: 200,
                        nullable: false),

                    Description = table.Column<string>(
                        type: "text",
                        nullable: true),

                    ManagerName = table.Column<string>(
                        type: "character varying(200)",
                        maxLength: 200,
                        nullable: true),

                    WorkGroup = table.Column<string>(
                        type: "character varying(200)",
                        maxLength: 200,
                        nullable: true),

                    ImageUrl = table.Column<string>(
                        type: "character varying(500)",
                        maxLength: 500,
                        nullable: true),

                    SortOrder = table.Column<int>(
                        type: "integer",
                        nullable: false),

                    Status = table.Column<string>(
                        type: "character varying(20)",
                        maxLength: 20,
                        nullable: false),

                    CreatedAt = table.Column<DateTime>(
                        type: "timestamp with time zone",
                        nullable: false),

                    UpdatedAt = table.Column<DateTime>(
                        type: "timestamp with time zone",
                        nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Departments", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Departments_Code",
                table: "Departments",
                column: "Code",
                unique: true);

            migrationBuilder.InsertData(
                table: "Departments",
                columns: new[]
                {
            "Id",
            "Code",
            "CreatedAt",
            "Description",
            "ImageUrl",
            "ManagerName",
            "Name",
            "SortOrder",
            "Status",
            "UpdatedAt",
            "WorkGroup"
                },
                values: new object[,]
                {
            {
                1,
                "FRONT_OFFICE",
                new DateTime(2026, 9, 17, 2, 0, 0, DateTimeKind.Utc),
                "Tiếp đón khách, check-in/out, tư vấn dịch vụ",
                null,
                "Nguyễn Văn A",
                "Lễ tân",
                1,
                "ACTIVE",
                null,
                "Tiếp đón - Lưu trú"
            },
            {
                2,
                "HOUSEKEEPING",
                new DateTime(2026, 9, 17, 2, 0, 0, DateTimeKind.Utc),
                "Vệ sinh, sắp xếp và kiểm tra tình trạng phòng",
                null,
                "Trần Thị B",
                "Buồng phòng",
                2,
                "ACTIVE",
                null,
                "Dọn dẹp - Vệ sinh"
            },
            {
                3,
                "F_AND_B",
                new DateTime(2026, 9, 17, 2, 0, 0, DateTimeKind.Utc),
                "Nhà hàng, quầy bar, phục vụ món ăn tại phòng",
                null,
                "Lê Văn C",
                "Nhà hàng & Ẩm thực",
                3,
                "ACTIVE",
                null,
                "Ẩm thực - Phục vụ"
            },
            {
                4,
                "ENGINEERING",
                new DateTime(2026, 9, 17, 2, 0, 0, DateTimeKind.Utc),
                "Bảo trì kỹ thuật toàn khu nghỉ dưỡng",
                null,
                "Phạm Văn D",
                "Kỹ thuật",
                4,
                "ACTIVE",
                null,
                "Bảo trì - Sửa chữa"
            },
            {
                5,
                "SALES_MARKETING",
                new DateTime(2026, 9, 17, 2, 0, 0, DateTimeKind.Utc),
                "Bán phòng, kênh OTA, chiến dịch marketing",
                null,
                "Đỗ Thị E",
                "Kinh doanh & Marketing",
                5,
                "ACTIVE",
                null,
                "Bán hàng - OTA"
            }
                });

            migrationBuilder.InsertData(
                table: "PermissionGroups",
                columns: new[]
                {
            "Id",
            "Code",
            "Name",
            "SortOrder"
                },
                values: new object[]
                {
            25,
            "DEPARTMENT_MANAGEMENT",
            "Quản lý phòng ban",
            9
                });

            migrationBuilder.InsertData(
                table: "Permissions",
                columns: new[]
                {
            "Id",
            "Code",
            "Name",
            "PermissionGroupId",
            "SortOrder"
                },
                values: new object[,]
                {
            { 121, "DEPARTMENTS_VIEW", "Xem", 25, 1 },
            { 122, "DEPARTMENTS_CREATE", "Thêm mới", 25, 2 },
            { 123, "DEPARTMENTS_UPDATE", "Sửa", 25, 3 },
            { 124, "DEPARTMENTS_DELETE", "Xóa", 25, 4 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 121);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 122);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 123);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 124);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DropTable(
                name: "Departments");
        }
    }
}
