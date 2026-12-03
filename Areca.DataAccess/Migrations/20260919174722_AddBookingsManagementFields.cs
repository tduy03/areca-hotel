using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingsManagementFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.AddColumn<string>(
                name: "Group",
                table: "Amenities",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "Price",
                table: "Amenities",
                type: "numeric",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "Group", "Price" },
                values: new object[] { "AMENITY", null });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "Code", "Description", "Group", "Name", "Price" },
                values: new object[] { "SHUTTLE", "Xe đưa đón cao cấp từ sân bay / ga tàu về tận resort", "EXTRA", "Đưa đón sân bay", 350000m });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "Code", "Description", "Group", "Name", "Price" },
                values: new object[] { "BBQ", "Đặt tiệc BBQ tại vườn hoặc bên hồ bơi", "EXTRA", "Tiệc BBQ ngoài trời", 600000m });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "Code", "Description", "Group", "Name", "Price" },
                values: new object[] { "SPA", "Liệu trình thư giãn chuyên sâu tại spa", "EXTRA", "Spa & Trị liệu", 450000m });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 10,
                columns: new[] { "Code", "Description", "Group", "Name", "Price" },
                values: new object[] { "INSURANCE", "Bảo hiểm du lịch cho toàn bộ thời gian lưu trú", "EXTRA", "Bảo hiểm du lịch", 120000m });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Group",
                table: "Amenities");

            migrationBuilder.DropColumn(
                name: "Price",
                table: "Amenities");

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "Code", "Description", "Name" },
                values: new object[] { "SAFE", null, "Két sắt" });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "Code", "Description", "Name" },
                values: new object[] { "HAIRDRYER", null, "Máy sấy tóc" });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "Code", "Description", "Name" },
                values: new object[] { "FRIDGE", null, "Tủ lạnh" });

            migrationBuilder.UpdateData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 10,
                columns: new[] { "Code", "Description", "Name" },
                values: new object[] { "KETTLE", null, "Ấm đun nước siêu tốc" });

            migrationBuilder.InsertData(
                table: "Amenities",
                columns: new[] { "Id", "Code", "CreatedAt", "Description", "Icon", "Name", "SortOrder", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 11, "SEAVIEW", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Hướng nhìn ra biển", 11, "ACTIVE", null },
                    { 12, "SAUNA", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Phòng xông hơi", 12, "ACTIVE", null }
                });
        }
    }
}
