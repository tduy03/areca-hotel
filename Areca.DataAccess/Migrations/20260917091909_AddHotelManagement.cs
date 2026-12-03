using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Areca.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddHotelManagement : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Amenities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Code = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Icon = table.Column<string>(type: "text", nullable: true),
                    Description = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Amenities", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Bookings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    BookingCode = table.Column<string>(type: "text", nullable: false),
                    CustomerName = table.Column<string>(type: "text", nullable: false),
                    CustomerEmail = table.Column<string>(type: "text", nullable: true),
                    CustomerPhone = table.Column<string>(type: "text", nullable: true),
                    CheckInDate = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    CheckOutDate = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    AdultCount = table.Column<int>(type: "integer", nullable: false),
                    ChildCount = table.Column<int>(type: "integer", nullable: false),
                    TotalPrice = table.Column<decimal>(type: "numeric", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Note = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Bookings", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RoomTypes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Code = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Area = table.Column<decimal>(type: "numeric", nullable: true),
                    Bedrooms = table.Column<int>(type: "integer", nullable: true),
                    Bathrooms = table.Column<int>(type: "integer", nullable: true),
                    Beds = table.Column<int>(type: "integer", nullable: true),
                    MaxAdults = table.Column<int>(type: "integer", nullable: true),
                    MaxChildren = table.Column<int>(type: "integer", nullable: true),
                    ExtraBeds = table.Column<int>(type: "integer", nullable: true),
                    Description = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    VR360Url = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomTypes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RoomImages",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: false),
                    ThumbnailUrl = table.Column<string>(type: "text", nullable: true),
                    IsPrimary = table.Column<bool>(type: "boolean", nullable: false),
                    SortOrder = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomImages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RoomImages_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RoomPrices",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    StartDate = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    EndDate = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    Price = table.Column<decimal>(type: "numeric", nullable: false),
                    PriceType = table.Column<string>(type: "text", nullable: false),
                    Priority = table.Column<int>(type: "integer", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomPrices", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RoomPrices_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Rooms",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    RoomNumber = table.Column<string>(type: "text", nullable: false),
                    RoomName = table.Column<string>(type: "text", nullable: true),
                    Floor = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Note = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Rooms", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Rooms_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RoomTypeAmenities",
                columns: table => new
                {
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    AmenityId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomTypeAmenities", x => new { x.RoomTypeId, x.AmenityId });
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenities_Amenities_AmenityId",
                        column: x => x.AmenityId,
                        principalTable: "Amenities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenities_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "BookingRooms",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    BookingId = table.Column<int>(type: "integer", nullable: false),
                    RoomId = table.Column<int>(type: "integer", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "numeric", nullable: false),
                    TotalPrice = table.Column<decimal>(type: "numeric", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BookingRooms", x => x.Id);
                    table.ForeignKey(
                        name: "FK_BookingRooms_Bookings_BookingId",
                        column: x => x.BookingId,
                        principalTable: "Bookings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_BookingRooms_Rooms_RoomId",
                        column: x => x.RoomId,
                        principalTable: "Rooms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Amenities",
                columns: new[] { "Id", "Code", "CreatedAt", "Description", "Icon", "Name", "SortOrder", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, "WIFI", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Wi-Fi tốc độ cao", 1, "ACTIVE", null },
                    { 2, "AC", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Điều hòa", 2, "ACTIVE", null },
                    { 3, "TV", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Tivi màn hình phẳng", 3, "ACTIVE", null },
                    { 4, "MINIBAR", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Mini bar", 4, "ACTIVE", null },
                    { 5, "BATHTUB", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Bồn tắm", 5, "ACTIVE", null },
                    { 6, "BALCONY", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), null, null, "Ban công", 6, "ACTIVE", null }
                });

            migrationBuilder.InsertData(
                table: "Bookings",
                columns: new[] { "Id", "AdultCount", "BookingCode", "CheckInDate", "CheckOutDate", "ChildCount", "CreatedAt", "CustomerEmail", "CustomerName", "CustomerPhone", "Note", "Status", "TotalPrice", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, 2, "BK20260920001", new DateTime(2026, 9, 20, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 24, 0, 0, 0, 0, DateTimeKind.Utc), 1, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Nguyễn Văn A", "0912345678", "Khách đặt qua điện thoại", "CONFIRMED", 4000000m, null },
                    { 2, 2, "BK20260923002", new DateTime(2026, 9, 23, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 28, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Trần Thị B", "0987654321", "", "CHECKED_IN", 12500000m, null },
                    { 3, 4, "BK20261002003", new DateTime(2026, 10, 2, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 10, 5, 0, 0, 0, 0, DateTimeKind.Utc), 2, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Lê Văn C", "0934567890", "Cần giường phụ", "PENDING", 12000000m, null },
                    { 4, 2, "BK20260925004", new DateTime(2026, 9, 25, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 9, 26, 0, 0, 0, 0, DateTimeKind.Utc), 0, new DateTime(2026, 9, 17, 3, 0, 0, 0, DateTimeKind.Utc), null, "Phạm Thị D", "0901234567", "", "CONFIRMED", 1000000m, null }
                });

            migrationBuilder.InsertData(
                table: "PermissionGroups",
                columns: new[] { "Id", "Code", "Name", "SortOrder" },
                values: new object[,]
                {
                    { 20, "ROOM_TYPE_MANAGEMENT", "Quản lý loại phòng", 4 },
                    { 21, "ROOM_MANAGEMENT", "Quản lý phòng", 5 },
                    { 22, "ROOM_PRICE_MANAGEMENT", "Quản lý giá phòng", 6 },
                    { 23, "CALENDAR_MANAGEMENT", "Calendar phòng", 7 },
                    { 24, "AMENITY_MANAGEMENT", "Quản lý tiện nghi", 8 }
                });

            migrationBuilder.InsertData(
                table: "RoomTypes",
                columns: new[] { "Id", "Area", "Bathrooms", "Bedrooms", "Beds", "Code", "CreatedAt", "Description", "ExtraBeds", "MaxAdults", "MaxChildren", "Name", "Status", "UpdatedAt", "VR360Url" },
                values: new object[,]
                {
                    { 1, 25m, 1, 1, 1, "SUPERIOR", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Phòng tiêu chuẩn cao cấp", 0, 2, 1, "Superior", "ACTIVE", null, null },
                    { 2, 32m, 1, 1, 1, "DELUXE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Phòng deluxe rộng rãi", 1, 2, 2, "Deluxe", "ACTIVE", null, null },
                    { 3, 45m, 1, 2, 2, "SUITE", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Phòng suite cao cấp", 1, 3, 1, "Suite", "ACTIVE", null, null },
                    { 4, 70m, 2, 2, 2, "VILLA", new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "Biệt thự hướng biển", 2, 4, 2, "Villa", "ACTIVE", null, null }
                });

            migrationBuilder.InsertData(
                table: "Permissions",
                columns: new[] { "Id", "Code", "Name", "PermissionGroupId", "SortOrder" },
                values: new object[,]
                {
                    { 101, "ROOM_TYPES_VIEW", "Xem", 20, 1 },
                    { 102, "ROOM_TYPES_CREATE", "Thêm mới", 20, 2 },
                    { 103, "ROOM_TYPES_UPDATE", "Sửa", 20, 3 },
                    { 104, "ROOM_TYPES_DELETE", "Xóa", 20, 4 },
                    { 105, "ROOMS_VIEW", "Xem", 21, 1 },
                    { 106, "ROOMS_CREATE", "Thêm mới", 21, 2 },
                    { 107, "ROOMS_UPDATE", "Sửa", 21, 3 },
                    { 108, "ROOMS_DELETE", "Xóa", 21, 4 },
                    { 109, "ROOM_PRICES_VIEW", "Xem", 22, 1 },
                    { 110, "ROOM_PRICES_CREATE", "Thêm mới", 22, 2 },
                    { 111, "ROOM_PRICES_UPDATE", "Sửa", 22, 3 },
                    { 112, "ROOM_PRICES_DELETE", "Xóa", 22, 4 },
                    { 113, "CALENDAR_VIEW", "Xem", 23, 1 },
                    { 114, "AMENITIES_VIEW", "Xem", 24, 1 },
                    { 115, "AMENITIES_CREATE", "Thêm mới", 24, 2 },
                    { 116, "AMENITIES_UPDATE", "Sửa", 24, 3 },
                    { 117, "AMENITIES_DELETE", "Xóa", 24, 4 }
                });

            migrationBuilder.InsertData(
                table: "RoomPrices",
                columns: new[] { "Id", "CreatedAt", "EndDate", "Name", "Price", "PriceType", "Priority", "RoomTypeId", "StartDate", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Superior", 1000000m, "DEFAULT", 0, 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 2, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Deluxe", 1500000m, "DEFAULT", 0, 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 3, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Suite", 2500000m, "DEFAULT", 0, 3, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 4, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá mặc định Villa", 4000000m, "DEFAULT", 0, 4, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 5, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Superior", 1200000m, "WEEKEND", 10, 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null },
                    { 6, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 12, 31, 0, 0, 0, 0, DateTimeKind.Utc), "Giá cuối tuần Deluxe", 1800000m, "WEEKEND", 10, 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ACTIVE", null }
                });

            migrationBuilder.InsertData(
                table: "RoomTypeAmenities",
                columns: new[] { "AmenityId", "RoomTypeId" },
                values: new object[,]
                {
                    { 1, 1 },
                    { 2, 1 },
                    { 3, 1 },
                    { 4, 1 },
                    { 1, 2 },
                    { 2, 2 },
                    { 3, 2 },
                    { 4, 2 },
                    { 5, 2 },
                    { 1, 3 },
                    { 2, 3 },
                    { 3, 3 },
                    { 4, 3 },
                    { 5, 3 },
                    { 6, 3 },
                    { 1, 4 },
                    { 2, 4 },
                    { 3, 4 },
                    { 4, 4 },
                    { 5, 4 },
                    { 6, 4 }
                });

            migrationBuilder.InsertData(
                table: "Rooms",
                columns: new[] { "Id", "CreatedAt", "Floor", "Note", "RoomName", "RoomNumber", "RoomTypeId", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 101", "101", 1, "AVAILABLE", null },
                    { 2, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 102", "102", 1, "AVAILABLE", null },
                    { 3, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 103", "103", 1, "AVAILABLE", null },
                    { 4, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "1", null, "Superior 104", "104", 1, "AVAILABLE", null },
                    { 5, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 201", "201", 2, "AVAILABLE", null },
                    { 6, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 202", "202", 2, "AVAILABLE", null },
                    { 7, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "2", null, "Deluxe 203", "203", 2, "AVAILABLE", null },
                    { 8, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "3", null, "Suite 301", "301", 3, "AVAILABLE", null },
                    { 9, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "3", null, "Suite 302", "302", 3, "AVAILABLE", null },
                    { 10, new DateTime(2026, 9, 17, 2, 0, 0, 0, DateTimeKind.Utc), "4", null, "Villa 401", "401", 4, "AVAILABLE", null }
                });

            migrationBuilder.InsertData(
                table: "BookingRooms",
                columns: new[] { "Id", "BookingId", "RoomId", "TotalPrice", "UnitPrice" },
                values: new object[,]
                {
                    { 1, 1, 1, 4000000m, 1000000m },
                    { 2, 2, 8, 12500000m, 2500000m },
                    { 3, 3, 10, 12000000m, 4000000m },
                    { 4, 4, 2, 1000000m, 1000000m }
                });

            migrationBuilder.InsertData(
                table: "RolePermissions",
                columns: new[] { "PermissionId", "RoleId" },
                values: new object[,]
                {
                    { 101, 2 },
                    { 102, 2 },
                    { 103, 2 },
                    { 104, 2 },
                    { 105, 2 },
                    { 106, 2 },
                    { 107, 2 },
                    { 108, 2 },
                    { 109, 2 },
                    { 110, 2 },
                    { 111, 2 },
                    { 112, 2 },
                    { 113, 2 },
                    { 114, 2 },
                    { 115, 2 },
                    { 116, 2 },
                    { 117, 2 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Amenities_Code",
                table: "Amenities",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_BookingRooms_BookingId",
                table: "BookingRooms",
                column: "BookingId");

            migrationBuilder.CreateIndex(
                name: "IX_BookingRooms_RoomId",
                table: "BookingRooms",
                column: "RoomId");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_BookingCode",
                table: "Bookings",
                column: "BookingCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RoomImages_RoomTypeId",
                table: "RoomImages",
                column: "RoomTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_RoomPrices_RoomTypeId",
                table: "RoomPrices",
                column: "RoomTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_RoomNumber",
                table: "Rooms",
                column: "RoomNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_RoomTypeId",
                table: "Rooms",
                column: "RoomTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypeAmenities_AmenityId",
                table: "RoomTypeAmenities",
                column: "AmenityId");

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypes_Code",
                table: "RoomTypes",
                column: "Code",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BookingRooms");

            migrationBuilder.DropTable(
                name: "RoomImages");

            migrationBuilder.DropTable(
                name: "RoomPrices");

            migrationBuilder.DropTable(
                name: "RoomTypeAmenities");

            migrationBuilder.DropTable(
                name: "Bookings");

            migrationBuilder.DropTable(
                name: "Rooms");

            migrationBuilder.DropTable(
                name: "Amenities");

            migrationBuilder.DropTable(
                name: "RoomTypes");

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 101, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 102, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 103, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 104, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 105, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 106, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 107, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 108, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 109, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 110, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 111, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 112, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 113, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 114, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 115, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 116, 2 });

            migrationBuilder.DeleteData(
                table: "RolePermissions",
                keyColumns: new[] { "PermissionId", "RoleId" },
                keyValues: new object[] { 117, 2 });

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 101);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 102);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 103);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 104);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 105);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 106);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 107);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 108);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 109);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 110);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 111);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 112);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 113);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 114);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 115);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 116);

            migrationBuilder.DeleteData(
                table: "Permissions",
                keyColumn: "Id",
                keyValue: 117);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "PermissionGroups",
                keyColumn: "Id",
                keyValue: 24);
        }
    }
}
