using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingNotificationsPermissions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "PermissionGroups",
                columns: new[] { "Id", "Code", "Name", "SortOrder" },
                values: new object[,]
                {
                    { 26, "NOTIFICATION_MANAGEMENT", "Quản lý thông báo", 26 }
                });

            migrationBuilder.InsertData(
                table: "Permissions",
                columns: new[] { "Id", "Code", "Name", "PermissionGroupId", "SortOrder" },
                values: new object[,]
                {
                    { 125, "BOOKING_NOTIFICATIONS_VIEW", "Xem thông báo", 26, 1 },
                    { 126, "BOOKING_NOTIFICATIONS_RESEND", "Gửi lại thông báo", 26, 2 }
                });

            migrationBuilder.InsertData(
                table: "RolePermissions",
                columns: new[] { "PermissionId", "RoleId" },
                values: new object[,]
                {
                    { 125, 2 },
                    { 126, 2 }
                });

            migrationBuilder.Sql("SELECT setval('\"PermissionGroups_Id_seq\"', (SELECT MAX(\"Id\") FROM \"PermissionGroups\"));");
            migrationBuilder.Sql("SELECT setval('\"Permissions_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Permissions\"));");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 125, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 126, 2 });

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 125);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 126);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 26);
        }
    }
}
