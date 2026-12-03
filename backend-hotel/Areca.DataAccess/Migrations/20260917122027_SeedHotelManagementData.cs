using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class SeedHotelManagementData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Amenities",
                columns: new[] { "Id", "Code", "CreatedAt", "Description", "Icon", "Name", "SortOrder", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 7, "SAFE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Két sắt", 7, "ACTIVE", null },
                    { 8, "HAIRDRYER", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Máy sấy tóc", 8, "ACTIVE", null },
                    { 9, "FRIDGE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Tủ lạnh", 9, "ACTIVE", null },
                    { 10, "KETTLE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Ấm đun nước siêu tốc", 10, "ACTIVE", null },
                    { 11, "SEAVIEW", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Hướng nhìn ra biển", 11, "ACTIVE", null },
                    { 12, "SAUNA", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Phòng xông hơi", 12, "ACTIVE", null }
                });

            migrationBuilder.InsertData(
                table: "Bookings",
                columns: new[] { "Id", "AdultCount", "BookingCode", "CheckInDate", "CheckOutDate", "ChildCount", "CreatedAt", "CustomerEmail", "CustomerName", "CustomerPhone", "Note", "Status", "TotalPrice", "UpdatedAt" },
                values: new object[,]
                {
                    { 5, 2, "BK20260918005", new DateTime(2026, 9, 18, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 21, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Huỳnh Văn E", "0911222333", "Khách du lịch Hà Nội", "CONFIRMED", 3000000m, null },
                    { 6, 2, "BK20260920006", new DateTime(2026, 9, 20, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 22, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Võ Thị F", "0977888999", "", "CONFIRMED", 2000000m, null },
                    { 7, 4, "BK20260922007", new DateTime(2026, 9, 22, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 25, 0, 0, 0, 0, DateTimeKind.Utc), 2, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Đặng Minh G", "0933111222", "Gia đình có trẻ em, cần nôi", "CONFIRMED", 9600000m, null },
                    { 8, 3, "BK20260926008", new DateTime(2026, 9, 26, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 28, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Bùi Văn H", "0944555666", "Mừng kỷ niệm", "CHECKED_IN", 12000000m, null },
                    { 9, 2, "BK20260930009", new DateTime(2026, 9, 30, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 2, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Trịnh Thị I", "0966777888", "", "PENDING", 3000000m, null },
                    { 10, 6, "BK20261006010", new DateTime(2026, 10, 6, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 9, 0, 0, 0, 0, DateTimeKind.Utc), 3, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Ngô Minh K", "0922333444", "Hội nghị khách hàng", "CONFIRMED", 30000000m, null },
                    { 11, 2, "BK20261010011", new DateTime(2026, 10, 10, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 13, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Dương Văn L", "0911000111", "", "CONFIRMED", 7500000m, null },
                    { 12, 2, "BK20261015012", new DateTime(2026, 10, 15, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 18, 0, 0, 0, 0, DateTimeKind.Utc), 1, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Mai Thị M", "0900222333", "Khách quen", "PENDING", 4500000m, null },
                    { 13, 2, "BK20260930013", new DateTime(2026, 9, 30, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 1, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Trần Văn X", "0900123456", "Khách hủy do thay đổi lịch", "CANCELLED", 1000000m, null }
                });

            migrationBuilder.InsertData(
                table: "RoomImages",
                columns: new[] { "Id", "ImageUrl", "IsPrimary", "RoomTypeId", "SortOrder", "ThumbnailUrl" },
                values: new object[,]
                {
                    { 1, "https://picsum.photos/seed/hotel-superior-a/800/600", true, 1, 1, null },
                    { 2, "https://picsum.photos/seed/hotel-superior-b/800/600", false, 1, 2, null },
                    { 3, "https://picsum.photos/seed/hotel-deluxe-a/800/600", true, 2, 1, null },
                    { 4, "https://picsum.photos/seed/hotel-deluxe-b/800/600", false, 2, 2, null },
                    { 5, "https://picsum.photos/seed/hotel-suite-a/800/600", true, 3, 1, null },
                    { 6, "https://picsum.photos/seed/hotel-suite-b/800/600", false, 3, 2, null },
                    { 7, "https://picsum.photos/seed/hotel-villa-a/800/600", true, 4, 1, null },
                    { 8, "https://picsum.photos/seed/hotel-villa-b/800/600", false, 4, 2, null }
                });

            migrationBuilder.InsertData(
                table: "RoomPrices",
                columns: new[] { "Id", "CreatedAt", "EndDate", "Name", "Price", "PriceType", "Priority", "RoomTypeId", "StartDate", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 7, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Suite", 3000000m, "WEEKEND", 10, 3, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 8, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Villa", 4800000m, "WEEKEND", 10, 4, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 13, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 4, 0, 0, 0, 0, DateTimeKind.Utc), "Giá nghỉ lễ Quốc khánh 2/9", 5200000m, "HOLIDAY", 20, 4, new DateTime(2026, 9, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 14, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2027, 1, 3, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cao điểm Tết Dương lịch", 3500000m, "SPECIAL", 20, 3, new DateTime(2026, 12, 28, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null }
                });

            migrationBuilder.InsertData(
                table: "RoomTypes",
                columns: new[] { "Id", "Area", "Bathrooms", "Bedrooms", "Beds", "Code", "CreatedAt", "Description", "ExtraBeds", "MaxAdults", "MaxChildren", "Name", "Status", "UpdatedAt", "VR360Url" },
                values: new object[,]
                {
                    { 5, 55m, 2, 2, 2, "FAMILY", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Phòng gia đình rộng rãi, phù hợp nhóm đông người", 2, 4, 2, "Family", "ACTIVE", null, null },
                    { 6, 110m, 3, 3, 3, "PENTHOUSE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Penthouse đẳng cấp, view trọn thành phố", 2, 5, 3, "Penthouse", "ACTIVE", null, null }
                });

            migrationBuilder.InsertData(
                table: "Rooms",
                columns: new[] { "Id", "CreatedAt", "Floor", "Note", "RoomName", "RoomNumber", "RoomTypeId", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 11, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 105", "105", 1, "AVAILABLE", null },
                    { 12, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 106", "106", 1, "MAINTENANCE", null },
                    { 13, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 107", "107", 1, "AVAILABLE", null },
                    { 14, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 204", "204", 2, "AVAILABLE", null },
                    { 15, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 205", "205", 2, "AVAILABLE", null },
                    { 16, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 206", "206", 2, "MAINTENANCE", null },
                    { 17, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "3", null, "Suite 303", "303", 3, "AVAILABLE", null },
                    { 18, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "3", null, "Suite 304", "304", 3, "RESERVED", null },
                    { 19, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "4", null, "Villa 402", "402", 4, "AVAILABLE", null },
                    { 20, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "4", null, "Villa 403", "403", 4, "MAINTENANCE", null }
                });

            migrationBuilder.InsertData(
                table: "BookingRooms",
                columns: new[] { "Id", "BookingId", "RoomId", "TotalPrice", "UnitPrice" },
                values: new object[,]
                {
                    { 5, 5, 3, 3000000m, 1000000m },
                    { 6, 6, 4, 2000000m, 1000000m },
                    { 9, 9, 5, 3000000m, 1500000m },
                    { 10, 10, 19, 12000000m, 4000000m },
                    { 12, 11, 17, 7500000m, 2500000m },
                    { 13, 12, 7, 4500000m, 1500000m },
                    { 14, 13, 11, 1000000m, 1000000m }
                });

            migrationBuilder.InsertData(
                table: "RoomImages",
                columns: new[] { "Id", "ImageUrl", "IsPrimary", "RoomTypeId", "SortOrder", "ThumbnailUrl" },
                values: new object[,]
                {
                    { 9, "https://picsum.photos/seed/hotel-family-a/800/600", true, 5, 1, null },
                    { 10, "https://picsum.photos/seed/hotel-family-b/800/600", false, 5, 2, null },
                    { 11, "https://picsum.photos/seed/hotel-family-c/800/600", false, 5, 3, null },
                    { 12, "https://picsum.photos/seed/hotel-penthouse-a/800/600", true, 6, 1, null },
                    { 13, "https://picsum.photos/seed/hotel-penthouse-b/800/600", false, 6, 2, null },
                    { 14, "https://picsum.photos/seed/hotel-penthouse-c/800/600", false, 6, 3, null }
                });

            migrationBuilder.InsertData(
                table: "RoomPrices",
                columns: new[] { "Id", "CreatedAt", "EndDate", "Name", "Price", "PriceType", "Priority", "RoomTypeId", "StartDate", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 9, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Family", 3200000m, "DEFAULT", 0, 5, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 10, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Family", 3800000m, "WEEKEND", 10, 5, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 11, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Penthouse", 6000000m, "DEFAULT", 0, 6, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 12, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Penthouse", 7200000m, "WEEKEND", 10, 6, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null }
                });

            migrationBuilder.InsertData(
                table: "RoomTypeAmenities",
                columns: new[] { "AmenityId", "RoomTypeId" },
                values: new object[,]
                {
                    { 1, 5 },
                    { 2, 5 },
                    { 3, 5 },
                    { 4, 5 },
                    { 7, 5 },
                    { 9, 5 },
                    { 10, 5 },
                    { 1, 6 },
                    { 2, 6 },
                    { 3, 6 },
                    { 4, 6 },
                    { 5, 6 },
                    { 6, 6 },
                    { 7, 6 },
                    { 8, 6 },
                    { 9, 6 },
                    { 10, 6 },
                    { 11, 6 },
                    { 12, 6 }
                });

            migrationBuilder.InsertData(
                table: "Rooms",
                columns: new[] { "Id", "CreatedAt", "Floor", "Note", "RoomName", "RoomNumber", "RoomTypeId", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 21, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "5", null, "Family 501", "501", 5, "AVAILABLE", null },
                    { 22, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "5", null, "Family 502", "502", 5, "AVAILABLE", null },
                    { 23, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "6", null, "Penthouse 601", "601", 6, "AVAILABLE", null },
                    { 24, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "6", null, "Penthouse 602", "602", 6, "AVAILABLE", null }
                });

            migrationBuilder.InsertData(
                table: "BookingRooms",
                columns: new[] { "Id", "BookingId", "RoomId", "TotalPrice", "UnitPrice" },
                values: new object[,]
                {
                    { 7, 7, 21, 9600000m, 3200000m },
                    { 8, 8, 23, 12000000m, 6000000m },
                    { 11, 10, 24, 18000000m, 6000000m }
                });

            migrationBuilder.Sql("SELECT setval('\"Amenities_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Amenities\"));");
            migrationBuilder.Sql("SELECT setval('\"RoomTypes_Id_seq\"', (SELECT MAX(\"Id\") FROM \"RoomTypes\"));");
            migrationBuilder.Sql("SELECT setval('\"Rooms_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Rooms\"));");
            migrationBuilder.Sql("SELECT setval('\"RoomPrices_Id_seq\"', (SELECT MAX(\"Id\") FROM \"RoomPrices\"));");
            migrationBuilder.Sql("SELECT setval('\"RoomImages_Id_seq\"', (SELECT MAX(\"Id\") FROM \"RoomImages\"));");
            migrationBuilder.Sql("SELECT setval('\"Bookings_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Bookings\"));");
            migrationBuilder.Sql("SELECT setval('\"BookingRooms_Id_seq\"', (SELECT MAX(\"Id\") FROM \"BookingRooms\"));");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "BookingRooms",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "RoomImages",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "RoomPrices",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 1, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 2, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 3, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 4, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 7, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 9, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 10, 5 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 1, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 2, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 3, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 4, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 5, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 6, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 7, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 8, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 9, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 10, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 11, 6 });

            migrationBuilder.DeleteData(
                table: "RoomTypeAmenities",
                keyColumns: new[] { "AmenityId", "RoomTypeId" },
                keyValues: new object[] { 12, 6 });

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Amenities",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "RoomTypes",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "RoomTypes",
                keyColumn: "Id",
                keyValue: 6);
        }
    }
}
