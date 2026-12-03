using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingPermissions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Permissions",
                columns: new[] { "Id", "Code", "Name", "PermissionGroupId", "SortOrder" },
                values: new object[,]
                {
                    { 118, "CALENDAR_BOOKING_CREATE", "Tạo booking", 23, 2 },
                    { 119, "CALENDAR_BOOKING_UPDATE", "Sửa booking", 23, 3 },
                    { 120, "CALENDAR_BOOKING_CANCEL", "Hủy booking", 23, 4 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 118);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 119);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 120);
        }
    }
}
