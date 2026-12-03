using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingEnhancements : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "BabyCount",
                table: "Bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "Channel",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CustomerAddress",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Deposit",
                table: "Bookings",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountAmount",
                table: "Bookings",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "InternalNote",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InvoiceInfo",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsRoomAssigned",
                table: "Bookings",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsVatIncluded",
                table: "Bookings",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PaymentMethod",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "RequireInvoice",
                table: "Bookings",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "RoomCount",
                table: "Bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "RoomTypeId",
                table: "Bookings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SaleStaff",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SpecialRequest",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Surcharge",
                table: "Bookings",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "UnitPrice",
                table: "Bookings",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "VatInvoiceCode",
                table: "Bookings",
                type: "text",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 10,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 11,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 12,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 13,
                columns: new[] { "BabyCount", "Channel", "CustomerAddress", "Deposit", "DiscountAmount", "InternalNote", "InvoiceInfo", "IsRoomAssigned", "IsVatIncluded", "PaymentMethod", "RequireInvoice", "RoomCount", "RoomTypeId", "SaleStaff", "SpecialRequest", "Surcharge", "UnitPrice", "VatInvoiceCode" },
                values: new object[] { 0, null, null, 0m, 0m, null, null, false, false, null, false, 0, null, null, null, 0m, 0m, null });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_RoomTypeId",
                table: "Bookings",
                column: "RoomTypeId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_RoomTypes_RoomTypeId",
                table: "Bookings",
                column: "RoomTypeId",
                principalTable: "RoomTypes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_RoomTypes_RoomTypeId",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_RoomTypeId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "BabyCount",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "Channel",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "CustomerAddress",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "Deposit",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "DiscountAmount",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "InternalNote",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "InvoiceInfo",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "IsRoomAssigned",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "IsVatIncluded",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "PaymentMethod",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RequireInvoice",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RoomCount",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RoomTypeId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "SaleStaff",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "SpecialRequest",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "Surcharge",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "UnitPrice",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "VatInvoiceCode",
                table: "Bookings");
        }
    }
}
