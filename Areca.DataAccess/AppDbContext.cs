using Microsoft.EntityFrameworkCore;
using Areca.Entities.Entities;
using Areca.Entities.Enums;

namespace Areca.DataAccess
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public virtual DbSet<User> Users { get; set; }
        public virtual DbSet<Role> Roles { get; set; }
        public virtual DbSet<UserRole> UserRoles { get; set; }
        public virtual DbSet<PermissionGroup> PermissionGroups { get; set; }
        public virtual DbSet<Permission> Permissions { get; set; }
        public virtual DbSet<RolePermission> RolePermissions { get; set; }
        public virtual DbSet<ActivityLog> ActivityLogs { get; set; }
        public virtual DbSet<RoomType> RoomTypes { get; set; }
        public virtual DbSet<RoomImage> RoomImages { get; set; }
        public virtual DbSet<Amenity> Amenities { get; set; }
        public virtual DbSet<AdditionalService> AdditionalServices { get; set; }
        public virtual DbSet<RoomTypeAmenity> RoomTypeAmenities { get; set; }
        public virtual DbSet<Room> Rooms { get; set; }
        public virtual DbSet<RoomPrice> RoomPrices { get; set; }
        public virtual DbSet<RoomInventoryDay> RoomInventoryDays { get; set; }
        public virtual DbSet<Booking> Bookings { get; set; }
        public virtual DbSet<BookingPayment> BookingPayments { get; set; }
        public virtual DbSet<BookingRoom> BookingRooms { get; set; }
        public virtual DbSet<SiteContent> SiteContents { get; set; }
        public virtual DbSet<ContactInquiry> ContactInquiries { get; set; }
        public virtual DbSet<Service> Services { get; set; }
        public virtual DbSet<AboutContent> AboutContents { get; set; }
        public virtual DbSet<MediaAsset> MediaAssets { get; set; }
        public virtual DbSet<Department> Departments { get; set; }
        public virtual DbSet<BookingPaymentLink> BookingPaymentLinks { get; set; }
        public virtual DbSet<BookingNotification> BookingNotifications { get; set; }
        public virtual DbSet<Customer> Customers { get; set; }
        public virtual DbSet<BankAccount> BankAccounts { get; set; }
        public virtual DbSet<HourlyRoomRate> HourlyRoomRates { get; set; }
        public virtual DbSet<ReceiptConfig> ReceiptConfigs { get; set; }
        public virtual DbSet<Breakfast> Breakfasts { get; set; }
        public virtual DbSet<RoomTypeBreakfast> RoomTypeBreakfasts { get; set; }
        public virtual DbSet<InventoryProduct> InventoryProducts { get; set; }
        public virtual DbSet<InventoryAsset> InventoryAssets { get; set; }
        public virtual DbSet<StockVoucher> StockVouchers { get; set; }
        public virtual DbSet<StockVoucherItem> StockVoucherItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>().ToTable("Users");
            modelBuilder.Entity<User>()
                .HasIndex(x => x.UserName)
                .IsUnique();
            modelBuilder.Entity<User>()
                .HasOne(x => x.Department)
                .WithMany(x => x.Users)
                .HasForeignKey(x => x.DepartmentId)
                .OnDelete(DeleteBehavior.SetNull);
            modelBuilder.Entity<UserRole>().ToTable("UserRoles");
            modelBuilder.Entity<Role>().ToTable("Roles");

            modelBuilder.Entity<UserRole>()
                .HasOne(x => x.User)
                .WithMany(x => x.UserRoles)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserRole>()
                .HasOne(x => x.Role)
                .WithMany(x => x.UserRoles)
                .HasForeignKey(x => x.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Role>()
                .HasIndex(x => x.Code)
                .IsUnique();

            modelBuilder.Entity<UserRole>()
                .HasIndex(x => new { x.UserId, x.RoleId })
                .IsUnique();

            modelBuilder.Entity<RoomInventoryDay>().ToTable("RoomInventoryDays");
            modelBuilder.Entity<RoomInventoryDay>()
                .HasIndex(x => new { x.RoomTypeId, x.Date })
                .IsUnique();
            modelBuilder.Entity<RoomInventoryDay>()
                .HasOne(x => x.RoomType)
                .WithMany()
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<BookingPayment>().ToTable("BookingPayments");
            modelBuilder.Entity<BookingPayment>()
                .HasIndex(x => x.BookingId);
            modelBuilder.Entity<BookingPayment>()
                .HasOne(x => x.Booking)
                .WithMany(x => x.BookingPayments)
                .HasForeignKey(x => x.BookingId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PermissionGroup>().ToTable("PermissionGroups");
            modelBuilder.Entity<PermissionGroup>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<Permission>().ToTable("Permissions");
            modelBuilder.Entity<Permission>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<Permission>()
                .HasOne(x => x.PermissionGroup)
                .WithMany(x => x.Permissions)
                .HasForeignKey(x => x.PermissionGroupId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RolePermission>().ToTable("RolePermissions");
            modelBuilder.Entity<RolePermission>().HasKey(x => new { x.RoleId, x.PermissionId });
            modelBuilder.Entity<RolePermission>()
                .HasOne(x => x.Role)
                .WithMany(x => x.RolePermissions)
                .HasForeignKey(x => x.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RolePermission>()
                .HasOne(x => x.Permission)
                .WithMany(x => x.RolePermissions)
                .HasForeignKey(x => x.PermissionId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<RoomType>().ToTable("RoomTypes");
            modelBuilder.Entity<RoomType>()
                .HasIndex(x => x.Code)
                .IsUnique();
            modelBuilder.Entity<RoomType>()
                .Property(x => x.BedType)
                .HasMaxLength(100);

            modelBuilder.Entity<Department>().ToTable("Departments");
            modelBuilder.Entity<Department>()
                .HasIndex(x => x.Code)
                .IsUnique();
            modelBuilder.Entity<Department>()
                .Property(x => x.Code)
                .HasMaxLength(50);
            modelBuilder.Entity<Department>()
                .Property(x => x.Name)
                .HasMaxLength(200);
            modelBuilder.Entity<Department>()
                .Property(x => x.ManagerName)
                .HasMaxLength(200);
            modelBuilder.Entity<Department>()
                .Property(x => x.WorkGroup)
                .HasMaxLength(200);
            modelBuilder.Entity<Department>()
                .Property(x => x.ImageUrl)
                .HasMaxLength(500);
            modelBuilder.Entity<Department>()
                .Property(x => x.Status)
                .HasMaxLength(20);

            modelBuilder.Entity<Department>().HasData(
                new Department { Id = 1, Code = "FRONT_OFFICE", Name = "Lễ tân", ManagerName = "Nguyễn Văn A", WorkGroup = "Tiếp đón - Lưu trú", Description = "Tiếp đón khách, check-in/out, tư vấn dịch vụ", Status = "ACTIVE", SortOrder = 1, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Department { Id = 2, Code = "HOUSEKEEPING", Name = "Buồng phòng", ManagerName = "Trần Thị B", WorkGroup = "Dọn dẹp - Vệ sinh", Description = "Vệ sinh, sắp xếp và kiểm tra tình trạng phòng", Status = "ACTIVE", SortOrder = 2, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Department { Id = 3, Code = "F_AND_B", Name = "Nhà hàng & Ẩm thực", ManagerName = "Lê Văn C", WorkGroup = "Ẩm thực - Phục vụ", Description = "Nhà hàng, quầy bar, phục vụ món ăn tại phòng", Status = "ACTIVE", SortOrder = 3, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Department { Id = 4, Code = "ENGINEERING", Name = "Kỹ thuật", ManagerName = "Phạm Văn D", WorkGroup = "Bảo trì - Sửa chữa", Description = "Bảo trì kỹ thuật toàn khu nghỉ dưỡng", Status = "ACTIVE", SortOrder = 4, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Department { Id = 5, Code = "SALES_MARKETING", Name = "Kinh doanh & Marketing", ManagerName = "Đỗ Thị E", WorkGroup = "Bán hàng - OTA", Description = "Bán phòng, kênh OTA, chiến dịch marketing", Status = "ACTIVE", SortOrder = 5, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomImage>().ToTable("RoomImages");
            modelBuilder.Entity<RoomImage>()
                .HasOne(x => x.RoomType)
                .WithMany(x => x.RoomImages)
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Amenity>().ToTable("Amenities");
            modelBuilder.Entity<Amenity>()
                .Property(x => x.Group)
                .HasMaxLength(30);
            modelBuilder.Entity<Amenity>()
                .HasIndex(x => x.Code)
                .IsUnique();

            modelBuilder.Entity<AdditionalService>().ToTable("AdditionalServices");
            modelBuilder.Entity<AdditionalService>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<AdditionalService>().Property(x => x.Code).HasMaxLength(50);
            modelBuilder.Entity<AdditionalService>().Property(x => x.Name).HasMaxLength(200);
            modelBuilder.Entity<AdditionalService>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<AdditionalService>().Property(x => x.Price).HasPrecision(18, 2);
            modelBuilder.Entity<AdditionalService>().HasData(
                new AdditionalService { Id = 1, Code = "SHUTTLE", Name = "Đưa đón sân bay khứ hồi", Description = "Xe Limousine đưa đón tận nơi 2 chiều an toàn, tiện nghi", Price = 350000m, Status = "ACTIVE", SortOrder = 1, CreatedAt = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc) },
                new AdditionalService { Id = 2, Code = "BBQ", Name = "Tiệc tối BBQ bên hồ", Description = "Bữa tối lãng mạn hải sản và thịt nướng bên hồ bơi resort", Price = 600000m, Status = "ACTIVE", SortOrder = 2, CreatedAt = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc) },
                new AdditionalService { Id = 3, Code = "SPA", Name = "Gói Spa thảo mộc 60 phút", Description = "Thư giãn toàn thân với tinh dầu thiên nhiên", Price = 450000m, Status = "ACTIVE", SortOrder = 3, CreatedAt = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc) },
                new AdditionalService { Id = 4, Code = "INSURANCE", Name = "Bảo hiểm du lịch nghỉ dưỡng", Description = "Bảo vệ quyền lợi chuyến đi lên tới 200.000.000đ", Price = 120000m, Status = "ACTIVE", SortOrder = 4, CreatedAt = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomTypeAmenity>().ToTable("RoomTypeAmenities");
            modelBuilder.Entity<RoomTypeAmenity>()
                .HasKey(x => new { x.RoomTypeId, x.AmenityId });
            modelBuilder.Entity<RoomTypeAmenity>()
                .HasOne(x => x.RoomType)
                .WithMany(x => x.RoomTypeAmenities)
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RoomTypeAmenity>()
                .HasOne(x => x.Amenity)
                .WithMany(x => x.RoomTypeAmenities)
                .HasForeignKey(x => x.AmenityId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Room>().ToTable("Rooms");
            modelBuilder.Entity<Room>()
                .HasIndex(x => x.RoomNumber)
                .IsUnique();
            modelBuilder.Entity<Room>()
                .HasOne(x => x.RoomType)
                .WithMany(x => x.Rooms)
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<RoomPrice>().ToTable("RoomPrices");
            modelBuilder.Entity<RoomPrice>()
                .HasOne(x => x.RoomType)
                .WithMany(x => x.RoomPrices)
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<BankAccount>().ToTable("BankAccounts");
            modelBuilder.Entity<BankAccount>().HasIndex(x => x.AccountNumber).IsUnique();
            modelBuilder.Entity<BankAccount>().Property(x => x.Status).HasMaxLength(20);

            modelBuilder.Entity<HourlyRoomRate>().ToTable("HourlyRoomRates");
            modelBuilder.Entity<HourlyRoomRate>().Property(x => x.Price).HasPrecision(18, 2);
            modelBuilder.Entity<HourlyRoomRate>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<HourlyRoomRate>().HasIndex(x => new { x.RoomTypeId, x.StartHour, x.EndHour });
            modelBuilder.Entity<HourlyRoomRate>().HasOne(x => x.RoomType).WithMany().HasForeignKey(x => x.RoomTypeId).OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ReceiptConfig>().ToTable("ReceiptConfigs");
            modelBuilder.Entity<ReceiptConfig>().Property(x => x.TaxRate).HasPrecision(5, 2);

            modelBuilder.Entity<Breakfast>().ToTable("Breakfasts");
            modelBuilder.Entity<Breakfast>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<Breakfast>().Property(x => x.Price).HasPrecision(18, 2);
            modelBuilder.Entity<Breakfast>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<RoomTypeBreakfast>().ToTable("RoomTypeBreakfasts");
            modelBuilder.Entity<RoomTypeBreakfast>().HasKey(x => new { x.RoomTypeId, x.BreakfastId });
            modelBuilder.Entity<RoomTypeBreakfast>().Property(x => x.PriceOverride).HasPrecision(18, 2);
            modelBuilder.Entity<RoomTypeBreakfast>().HasOne(x => x.RoomType).WithMany().HasForeignKey(x => x.RoomTypeId).OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RoomTypeBreakfast>().HasOne(x => x.Breakfast).WithMany().HasForeignKey(x => x.BreakfastId).OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<InventoryProduct>().ToTable("InventoryProducts");
            modelBuilder.Entity<InventoryProduct>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<InventoryProduct>().Property(x => x.UnitPrice).HasPrecision(18, 2);
            modelBuilder.Entity<InventoryProduct>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<InventoryAsset>().ToTable("InventoryAssets");
            modelBuilder.Entity<InventoryAsset>().HasIndex(x => x.Code).IsUnique();
            modelBuilder.Entity<InventoryAsset>().Property(x => x.PurchasePrice).HasPrecision(18, 2);
            modelBuilder.Entity<InventoryAsset>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<InventoryAsset>().Property(x => x.Condition).HasMaxLength(20);
            modelBuilder.Entity<StockVoucher>().ToTable("StockVouchers");
            modelBuilder.Entity<StockVoucher>().HasIndex(x => x.VoucherCode).IsUnique();
            modelBuilder.Entity<StockVoucher>().Property(x => x.Type).HasMaxLength(10);
            modelBuilder.Entity<StockVoucher>().Property(x => x.Status).HasMaxLength(20);
            modelBuilder.Entity<StockVoucherItem>().ToTable("StockVoucherItems");
            modelBuilder.Entity<StockVoucherItem>().Property(x => x.UnitPrice).HasPrecision(18, 2);
            modelBuilder.Entity<StockVoucherItem>().HasOne(x => x.StockVoucher).WithMany(x => x.Items).HasForeignKey(x => x.StockVoucherId).OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<StockVoucherItem>().HasOne(x => x.InventoryProduct).WithMany().HasForeignKey(x => x.InventoryProductId).OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<StockVoucherItem>().HasOne(x => x.InventoryAsset).WithMany().HasForeignKey(x => x.InventoryAssetId).OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Booking>().ToTable("Bookings");
            modelBuilder.Entity<Booking>()
                .HasIndex(x => x.BookingCode)
                .IsUnique();
            modelBuilder.Entity<Booking>()
                .HasOne(x => x.RoomType)
                .WithMany(x => x.Bookings)
                .HasForeignKey(x => x.RoomTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BookingRoom>().ToTable("BookingRooms");
            modelBuilder.Entity<BookingRoom>()
                .HasOne(x => x.Booking)
                .WithMany(x => x.BookingRooms)
                .HasForeignKey(x => x.BookingId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<BookingRoom>()
                .HasOne(x => x.Room)
                .WithMany(x => x.BookingRooms)
                .HasForeignKey(x => x.RoomId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<SiteContent>().ToTable("SiteContents");
            modelBuilder.Entity<ContactInquiry>().ToTable("ContactInquiries");
            modelBuilder.Entity<Service>().ToTable("Services"); modelBuilder.Entity<Service>().HasIndex(x => x.Slug).IsUnique();
            modelBuilder.Entity<AboutContent>().ToTable("AboutContents");
            modelBuilder.Entity<MediaAsset>().ToTable("MediaAssets");

            modelBuilder.Entity<BookingPaymentLink>().ToTable("BookingPaymentLinks");
            modelBuilder.Entity<BookingPaymentLink>()
                .HasIndex(x => x.OrderCode)
                .IsUnique();
            modelBuilder.Entity<BookingPaymentLink>()
                .HasIndex(x => x.PaymentLinkId)
                .IsUnique();
            modelBuilder.Entity<BookingPaymentLink>()
                .Property(x => x.Amount)
                .HasPrecision(18, 2);
            modelBuilder.Entity<BookingPaymentLink>()
                .HasOne(x => x.Booking)
                .WithMany(x => x.BookingPaymentLinks)
                .HasForeignKey(x => x.BookingId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<BookingNotification>().ToTable("BookingNotifications");
            modelBuilder.Entity<BookingNotification>()
                .HasOne(x => x.Booking)
                .WithMany(x => x.BookingNotifications)
                .HasForeignKey(x => x.BookingId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<BookingNotification>()
                .HasIndex(x => new { x.BookingId, x.Type });
            modelBuilder.Entity<BookingNotification>()
                .HasIndex(x => x.Status);

            modelBuilder.Entity<Customer>().ToTable("Customers");
            modelBuilder.Entity<Customer>()
                .HasIndex(x => x.Email)
                .IsUnique();
            modelBuilder.Entity<Customer>()
                .HasIndex(x => x.Phone)
                .IsUnique();
            modelBuilder.Entity<Customer>()
                .HasMany(x => x.Bookings)
                .WithOne(x => x.Customer)
                .HasForeignKey(x => x.CustomerId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<PermissionGroup>().HasData(
                new PermissionGroup { Id = 1, Code = "USER_MANAGEMENT", Name = "Quản lý người dùng", SortOrder = 1 },
                new PermissionGroup { Id = 2, Code = "ROLE_MANAGEMENT", Name = "Phân quyền người dùng", SortOrder = 2 },
                new PermissionGroup { Id = 13, Code = "LOG_MANAGEMENT", Name = "Nhật ký hệ thống", SortOrder = 3 },
                new PermissionGroup { Id = 20, Code = "ROOM_TYPE_MANAGEMENT", Name = "Quản lý loại phòng", SortOrder = 4 },
                new PermissionGroup { Id = 21, Code = "ROOM_MANAGEMENT", Name = "Quản lý phòng", SortOrder = 5 },
                new PermissionGroup { Id = 22, Code = "ROOM_PRICE_MANAGEMENT", Name = "Quản lý giá phòng", SortOrder = 6 },
                new PermissionGroup { Id = 23, Code = "CALENDAR_MANAGEMENT", Name = "Calendar phòng", SortOrder = 7 },
                new PermissionGroup { Id = 24, Code = "AMENITY_MANAGEMENT", Name = "Quản lý tiện nghi", SortOrder = 8 },
                new PermissionGroup { Id = 25, Code = "DEPARTMENT_MANAGEMENT", Name = "Quản lý phòng ban", SortOrder = 9 },
                new PermissionGroup { Id = 26, Code = "CUSTOMER_MANAGEMENT", Name = "Quản lý khách hàng", SortOrder = 10 });
            modelBuilder.Entity<Permission>().HasData(
                new Permission { Id = 1, PermissionGroupId = 1, Code = "USERS_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 2, PermissionGroupId = 1, Code = "USERS_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 3, PermissionGroupId = 1, Code = "USERS_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 4, PermissionGroupId = 1, Code = "USERS_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 5, PermissionGroupId = 1, Code = "USERS_STATUS", Name = "Mở/khóa tài khoản", SortOrder = 5 },
                new Permission { Id = 6, PermissionGroupId = 2, Code = "ROLES_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 7, PermissionGroupId = 2, Code = "ROLES_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 8, PermissionGroupId = 2, Code = "ROLES_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 9, PermissionGroupId = 2, Code = "ROLES_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 10, PermissionGroupId = 2, Code = "ROLES_ASSIGN_PERMISSIONS", Name = "Cập nhật phân quyền", SortOrder = 5 },
                new Permission { Id = 51, PermissionGroupId = 13, Code = "LOGS_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 52, PermissionGroupId = 13, Code = "LOGS_DELETE", Name = "Xóa", SortOrder = 2 },
                new Permission { Id = 101, PermissionGroupId = 20, Code = "ROOM_TYPES_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 102, PermissionGroupId = 20, Code = "ROOM_TYPES_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 103, PermissionGroupId = 20, Code = "ROOM_TYPES_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 104, PermissionGroupId = 20, Code = "ROOM_TYPES_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 105, PermissionGroupId = 21, Code = "ROOMS_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 106, PermissionGroupId = 21, Code = "ROOMS_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 107, PermissionGroupId = 21, Code = "ROOMS_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 108, PermissionGroupId = 21, Code = "ROOMS_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 109, PermissionGroupId = 22, Code = "ROOM_PRICES_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 110, PermissionGroupId = 22, Code = "ROOM_PRICES_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 111, PermissionGroupId = 22, Code = "ROOM_PRICES_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 112, PermissionGroupId = 22, Code = "ROOM_PRICES_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 113, PermissionGroupId = 23, Code = "CALENDAR_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 118, PermissionGroupId = 23, Code = "CALENDAR_BOOKING_CREATE", Name = "Tạo booking", SortOrder = 2 },
                new Permission { Id = 119, PermissionGroupId = 23, Code = "CALENDAR_BOOKING_UPDATE", Name = "Sửa booking", SortOrder = 3 },
                new Permission { Id = 120, PermissionGroupId = 23, Code = "CALENDAR_BOOKING_CANCEL", Name = "Hủy booking", SortOrder = 4 },
                new Permission { Id = 114, PermissionGroupId = 24, Code = "AMENITIES_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 115, PermissionGroupId = 24, Code = "AMENITIES_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 116, PermissionGroupId = 24, Code = "AMENITIES_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 117, PermissionGroupId = 24, Code = "AMENITIES_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 121, PermissionGroupId = 25, Code = "DEPARTMENTS_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 122, PermissionGroupId = 25, Code = "DEPARTMENTS_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 123, PermissionGroupId = 25, Code = "DEPARTMENTS_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 124, PermissionGroupId = 25, Code = "DEPARTMENTS_DELETE", Name = "Xóa", SortOrder = 4 },
                new Permission { Id = 125, PermissionGroupId = 26, Code = "CUSTOMERS_VIEW", Name = "Xem", SortOrder = 1 },
                new Permission { Id = 126, PermissionGroupId = 26, Code = "CUSTOMERS_CREATE", Name = "Thêm mới", SortOrder = 2 },
                new Permission { Id = 127, PermissionGroupId = 26, Code = "CUSTOMERS_UPDATE", Name = "Sửa", SortOrder = 3 },
                new Permission { Id = 128, PermissionGroupId = 26, Code = "CUSTOMERS_DELETE", Name = "Xóa", SortOrder = 4 });

            modelBuilder.Entity<Role>().HasData(
                new Role { Id = 1, Name = "Nhân viên", Code = "USER", Description = "Người dùng", CreatedAt = new DateTime(2026, 08, 20, 15, 43, 30, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 08, 29, 02, 05, 26, DateTimeKind.Utc) },
                new Role { Id = 2, Name = "Quản trị viên", Code = "SUPER_ADMIN", Description = "Quản trị viên", CreatedAt = new DateTime(2026, 08, 20, 15, 43, 30, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 08, 29, 02, 05, 14, DateTimeKind.Utc) },
                new Role { Id = 3, Name = "Quản lý", Code = "MANAGER", Description = "Người quản lý", CreatedAt = new DateTime(2026, 08, 20, 19, 12, 14, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 08, 29, 02, 04, 46, DateTimeKind.Utc) },
                new Role { Id = 4, Name = "Bảo vệ", Code = "SECURITY", Description = "Bảo vệ", CreatedAt = new DateTime(2026, 08, 20, 20, 03, 22, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 08, 29, 02, 04, 53, DateTimeKind.Utc) });

            modelBuilder.Entity<User>().HasData(
                new User { Id = 1, UserName = "user1", PasswordHash = "d341db7c246c68b31211241e9ba78a6069d0bacff625eaae4bf1ded8275363d2", Email = "user1@gmail.com", FullName = "User 1", Phone = "0123456789", Status = UserStatus.Active, CreatedAt = new DateTime(2026, 03, 30, 01, 21, 12, DateTimeKind.Utc) },
                new User { Id = 2, UserName = "admin", PasswordHash = "d341db7c246c68b31211241e9ba78a6069d0bacff625eaae4bf1ded8275363d2", Email = "admin@gmail.com", FullName = "Quản trị viên", Phone = "0392861103", Status = UserStatus.Active, CreatedAt = new DateTime(2026, 03, 09, 02, 34, 35, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 09, 03, 07, 44, 49, DateTimeKind.Utc) },
                new User { Id = 3, UserName = "user2", PasswordHash = "d341db7c246c68b31211241e9ba78a6069d0bacff625eaae4bf1ded8275363d2", Email = "user1@gmail.com", FullName = "User 1", Phone = "0123456789", Status = UserStatus.Active, CreatedAt = new DateTime(2026, 03, 30, 01, 24, 52, DateTimeKind.Utc) },
                new User { Id = 5, UserName = "tduy03", PasswordHash = "d341db7c246c68b31211241e9ba78a6069d0bacff625eaae4bf1ded8275363d2", Email = "dinhtuanduy01@gmail.com", FullName = "Đinh Tuấn Duy", Phone = "0392861103", Status = UserStatus.Active, CreatedAt = new DateTime(2026, 08, 20, 16, 01, 32, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 09, 08, 11, 31, 48, DateTimeKind.Utc) },
                new User { Id = 6, UserName = "emilys1", PasswordHash = "8867d039d6fd6fe9d68b3fa7500f2f21969b3ff5cb791d195db1353bac1af3f3", Email = "dinhtuanduy01@gmail.com", FullName = "Đinh Tuấn Duy", Phone = "0392861103", Status = UserStatus.Active, CreatedAt = new DateTime(2026, 08, 20, 17, 36, 51, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 09, 08, 11, 25, 47, DateTimeKind.Utc) });

            modelBuilder.Entity<UserRole>().HasData(
                new UserRole { Id = 1, UserId = 1, RoleId = 1, CreatedAt = new DateTime(2026, 08, 24, 10, 24, 27, DateTimeKind.Utc) },
                new UserRole { Id = 2, UserId = 3, RoleId = 1, CreatedAt = new DateTime(2026, 08, 24, 10, 23, 43, DateTimeKind.Utc) },
                new UserRole { Id = 4, UserId = 2, RoleId = 2, CreatedAt = new DateTime(2026, 09, 03, 07, 44, 49, DateTimeKind.Utc) },
                new UserRole { Id = 5, UserId = 5, RoleId = 1, CreatedAt = new DateTime(2026, 08, 24, 10, 24, 54, DateTimeKind.Utc) },
                new UserRole { Id = 7, UserId = 6, RoleId = 1, CreatedAt = new DateTime(2026, 09, 08, 11, 25, 47, DateTimeKind.Utc) });

            modelBuilder.Entity<RolePermission>().HasData(
                new RolePermission { RoleId = 1, PermissionId = 1 },
                new RolePermission { RoleId = 1, PermissionId = 3 },
                new RolePermission { RoleId = 1, PermissionId = 6 },
                new RolePermission { RoleId = 2, PermissionId = 1 },
                new RolePermission { RoleId = 2, PermissionId = 2 },
                new RolePermission { RoleId = 2, PermissionId = 3 },
                new RolePermission { RoleId = 2, PermissionId = 4 },
                new RolePermission { RoleId = 2, PermissionId = 5 },
                new RolePermission { RoleId = 2, PermissionId = 6 },
                new RolePermission { RoleId = 2, PermissionId = 7 },
                new RolePermission { RoleId = 2, PermissionId = 8 },
                new RolePermission { RoleId = 2, PermissionId = 9 },
                new RolePermission { RoleId = 2, PermissionId = 10 },
                new RolePermission { RoleId = 2, PermissionId = 51 },
                new RolePermission { RoleId = 2, PermissionId = 52 },
                new RolePermission { RoleId = 3, PermissionId = 1 },
                new RolePermission { RoleId = 4, PermissionId = 1 },
                new RolePermission { RoleId = 2, PermissionId = 101 },
                new RolePermission { RoleId = 2, PermissionId = 102 },
                new RolePermission { RoleId = 2, PermissionId = 103 },
                new RolePermission { RoleId = 2, PermissionId = 104 },
                new RolePermission { RoleId = 2, PermissionId = 105 },
                new RolePermission { RoleId = 2, PermissionId = 106 },
                new RolePermission { RoleId = 2, PermissionId = 107 },
                new RolePermission { RoleId = 2, PermissionId = 108 },
                new RolePermission { RoleId = 2, PermissionId = 109 },
                new RolePermission { RoleId = 2, PermissionId = 110 },
                new RolePermission { RoleId = 2, PermissionId = 111 },
                new RolePermission { RoleId = 2, PermissionId = 112 },
                new RolePermission { RoleId = 2, PermissionId = 113 },
                new RolePermission { RoleId = 2, PermissionId = 114 },
                new RolePermission { RoleId = 2, PermissionId = 115 },
                new RolePermission { RoleId = 2, PermissionId = 116 },
                new RolePermission { RoleId = 2, PermissionId = 117 },
                new RolePermission { RoleId = 2, PermissionId = 121 },
                new RolePermission { RoleId = 2, PermissionId = 122 },
                new RolePermission { RoleId = 2, PermissionId = 123 },
                new RolePermission { RoleId = 2, PermissionId = 124 },
                new RolePermission { RoleId = 2, PermissionId = 125 },
                new RolePermission { RoleId = 2, PermissionId = 126 },
                new RolePermission { RoleId = 2, PermissionId = 127 },
                new RolePermission { RoleId = 2, PermissionId = 128 });

            modelBuilder.Entity<Amenity>().HasData(
                new Amenity { Id = 1, Code = "WIFI", Name = "Wi-Fi tốc độ cao", Group = "AMENITY", Status = "ACTIVE", SortOrder = 1, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 2, Code = "AC", Name = "Điều hòa", Group = "AMENITY", Status = "ACTIVE", SortOrder = 2, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 3, Code = "TV", Name = "Tivi màn hình phẳng", Group = "AMENITY", Status = "ACTIVE", SortOrder = 3, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 4, Code = "MINIBAR", Name = "Mini bar", Group = "AMENITY", Status = "ACTIVE", SortOrder = 4, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 5, Code = "BATHTUB", Name = "Bồn tắm", Group = "AMENITY", Status = "ACTIVE", SortOrder = 5, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 6, Code = "BALCONY", Name = "Ban công", Group = "AMENITY", Status = "ACTIVE", SortOrder = 6, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 7, Code = "SHUTTLE", Name = "Đưa đón sân bay", Group = "EXTRA", Price = 350000, Description = "Xe đưa đón cao cấp từ sân bay / ga tàu về tận resort", Status = "ACTIVE", SortOrder = 7, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 8, Code = "BBQ", Name = "Tiệc BBQ ngoài trời", Group = "EXTRA", Price = 600000, Description = "Đặt tiệc BBQ tại vườn hoặc bên hồ bơi", Status = "ACTIVE", SortOrder = 8, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 9, Code = "SPA", Name = "Spa & Trị liệu", Group = "EXTRA", Price = 450000, Description = "Liệu trình thư giãn chuyên sâu tại spa", Status = "ACTIVE", SortOrder = 9, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Amenity { Id = 10, Code = "INSURANCE", Name = "Bảo hiểm du lịch", Group = "EXTRA", Price = 120000, Description = "Bảo hiểm du lịch cho toàn bộ thời gian lưu trú", Status = "ACTIVE", SortOrder = 10, CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomType>().HasData(
                new RoomType { Id = 1, Code = "SUPERIOR", Name = "Superior", Area = 25, Bedrooms = 1, Bathrooms = 1, Beds = 1, BedType = "1 giường đôi lớn", MaxAdults = 2, MaxChildren = 1, ExtraBeds = 0, Description = "Phòng tiêu chuẩn cao cấp", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomType { Id = 2, Code = "DELUXE", Name = "Deluxe", Area = 32, Bedrooms = 1, Bathrooms = 1, Beds = 2, BedType = "2 giường đơn", MaxAdults = 2, MaxChildren = 2, ExtraBeds = 1, Description = "Phòng deluxe rộng rãi", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomType { Id = 3, Code = "SUITE", Name = "Suite", Area = 45, Bedrooms = 2, Bathrooms = 1, Beds = 2, BedType = "1 giường King + 1 giường đơn", MaxAdults = 3, MaxChildren = 1, ExtraBeds = 1, Description = "Phòng suite cao cấp", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomType { Id = 4, Code = "VILLA", Name = "Villa", Area = 70, Bedrooms = 2, Bathrooms = 2, Beds = 3, BedType = "2 giường King + 1 sofa bed", MaxAdults = 4, MaxChildren = 2, ExtraBeds = 2, Description = "Biệt thự hướng biển", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomTypeAmenity>().HasData(
                new RoomTypeAmenity { RoomTypeId = 1, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 1, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 1, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 1, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 2, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 2, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 2, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 2, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 2, AmenityId = 5 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 5 },
                new RoomTypeAmenity { RoomTypeId = 3, AmenityId = 6 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 5 },
                new RoomTypeAmenity { RoomTypeId = 4, AmenityId = 6 });

            modelBuilder.Entity<Room>().HasData(
                new Room { Id = 1, RoomTypeId = 1, RoomNumber = "101", RoomName = "Superior 101", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 2, RoomTypeId = 1, RoomNumber = "102", RoomName = "Superior 102", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 3, RoomTypeId = 1, RoomNumber = "103", RoomName = "Superior 103", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 4, RoomTypeId = 1, RoomNumber = "104", RoomName = "Superior 104", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 5, RoomTypeId = 2, RoomNumber = "201", RoomName = "Deluxe 201", Floor = "2", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 6, RoomTypeId = 2, RoomNumber = "202", RoomName = "Deluxe 202", Floor = "2", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 7, RoomTypeId = 2, RoomNumber = "203", RoomName = "Deluxe 203", Floor = "2", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 8, RoomTypeId = 3, RoomNumber = "301", RoomName = "Suite 301", Floor = "3", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 9, RoomTypeId = 3, RoomNumber = "302", RoomName = "Suite 302", Floor = "3", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 10, RoomTypeId = 4, RoomNumber = "401", RoomName = "Villa 401", Floor = "4", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomPrice>().HasData(
                new RoomPrice { Id = 1, RoomTypeId = 1, Name = "Giá mặc định Superior", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 1000000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 2, RoomTypeId = 2, Name = "Giá mặc định Deluxe", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 1500000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 3, RoomTypeId = 3, Name = "Giá mặc định Suite", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 2500000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 4, RoomTypeId = 4, Name = "Giá mặc định Villa", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 4000000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 5, RoomTypeId = 1, Name = "Giá cuối tuần Superior", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 1200000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 6, RoomTypeId = 2, Name = "Giá cuối tuần Deluxe", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 1800000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<Booking>().HasData(
                new Booking { Id = 1, BookingCode = "BK20260920001", CustomerName = "Nguyễn Văn A", CustomerPhone = "0912345678", CheckInDate = new DateTime(2026, 09, 20, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 24, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 1, TotalPrice = 4000000, Status = "CONFIRMED", Note = "Khách đặt qua điện thoại", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 2, BookingCode = "BK20260923002", CustomerName = "Trần Thị B", CustomerPhone = "0987654321", CheckInDate = new DateTime(2026, 09, 23, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 28, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 12500000, Status = "CHECKED_IN", Note = "", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 3, BookingCode = "BK20261002003", CustomerName = "Lê Văn C", CustomerPhone = "0934567890", CheckInDate = new DateTime(2026, 10, 02, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 05, 0, 0, 0, DateTimeKind.Utc), AdultCount = 4, ChildCount = 2, TotalPrice = 12000000, Status = "PENDING", Note = "Cần giường phụ", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 4, BookingCode = "BK20260925004", CustomerName = "Phạm Thị D", CustomerPhone = "0901234567", CheckInDate = new DateTime(2026, 09, 25, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 26, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 1000000, Status = "CONFIRMED", Note = "", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<BookingRoom>().HasData(
                new BookingRoom { Id = 1, BookingId = 1, RoomId = 1, UnitPrice = 1000000, TotalPrice = 4000000 },
                new BookingRoom { Id = 2, BookingId = 2, RoomId = 8, UnitPrice = 2500000, TotalPrice = 12500000 },
                new BookingRoom { Id = 3, BookingId = 3, RoomId = 10, UnitPrice = 4000000, TotalPrice = 12000000 },
                new BookingRoom { Id = 4, BookingId = 4, RoomId = 2, UnitPrice = 1000000, TotalPrice = 1000000 });


            modelBuilder.Entity<RoomType>().HasData(
                new RoomType { Id = 5, Code = "FAMILY", Name = "Family", Area = 55, Bedrooms = 2, Bathrooms = 2, Beds = 2, MaxAdults = 4, MaxChildren = 2, ExtraBeds = 2, Description = "Phòng gia đình rộng rãi, phù hợp nhóm đông người", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomType { Id = 6, Code = "PENTHOUSE", Name = "Penthouse", Area = 110, Bedrooms = 3, Bathrooms = 3, Beds = 3, MaxAdults = 5, MaxChildren = 3, ExtraBeds = 2, Description = "Penthouse đẳng cấp, view trọn thành phố", Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomTypeAmenity>().HasData(
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 7 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 9 },
                new RoomTypeAmenity { RoomTypeId = 5, AmenityId = 10 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 1 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 2 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 3 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 4 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 5 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 6 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 7 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 8 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 9 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 10 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 11 },
                new RoomTypeAmenity { RoomTypeId = 6, AmenityId = 12 });

            modelBuilder.Entity<Room>().HasData(
                new Room { Id = 11, RoomTypeId = 1, RoomNumber = "105", RoomName = "Superior 105", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 12, RoomTypeId = 1, RoomNumber = "106", RoomName = "Superior 106", Floor = "1", Status = "MAINTENANCE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 13, RoomTypeId = 1, RoomNumber = "107", RoomName = "Superior 107", Floor = "1", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 14, RoomTypeId = 2, RoomNumber = "204", RoomName = "Deluxe 204", Floor = "2", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 15, RoomTypeId = 2, RoomNumber = "205", RoomName = "Deluxe 205", Floor = "2", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 16, RoomTypeId = 2, RoomNumber = "206", RoomName = "Deluxe 206", Floor = "2", Status = "MAINTENANCE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 17, RoomTypeId = 3, RoomNumber = "303", RoomName = "Suite 303", Floor = "3", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 18, RoomTypeId = 3, RoomNumber = "304", RoomName = "Suite 304", Floor = "3", Status = "RESERVED", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 19, RoomTypeId = 4, RoomNumber = "402", RoomName = "Villa 402", Floor = "4", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 20, RoomTypeId = 4, RoomNumber = "403", RoomName = "Villa 403", Floor = "4", Status = "MAINTENANCE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 21, RoomTypeId = 5, RoomNumber = "501", RoomName = "Family 501", Floor = "5", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 22, RoomTypeId = 5, RoomNumber = "502", RoomName = "Family 502", Floor = "5", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 23, RoomTypeId = 6, RoomNumber = "601", RoomName = "Penthouse 601", Floor = "6", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new Room { Id = 24, RoomTypeId = 6, RoomNumber = "602", RoomName = "Penthouse 602", Floor = "6", Status = "AVAILABLE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<RoomImage>().HasData(
                new RoomImage { Id = 1, RoomTypeId = 1, ImageUrl = "https://picsum.photos/seed/hotel-superior-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 2, RoomTypeId = 1, ImageUrl = "https://picsum.photos/seed/hotel-superior-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 3, RoomTypeId = 2, ImageUrl = "https://picsum.photos/seed/hotel-deluxe-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 4, RoomTypeId = 2, ImageUrl = "https://picsum.photos/seed/hotel-deluxe-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 5, RoomTypeId = 3, ImageUrl = "https://picsum.photos/seed/hotel-suite-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 6, RoomTypeId = 3, ImageUrl = "https://picsum.photos/seed/hotel-suite-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 7, RoomTypeId = 4, ImageUrl = "https://picsum.photos/seed/hotel-villa-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 8, RoomTypeId = 4, ImageUrl = "https://picsum.photos/seed/hotel-villa-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 9, RoomTypeId = 5, ImageUrl = "https://picsum.photos/seed/hotel-family-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 10, RoomTypeId = 5, ImageUrl = "https://picsum.photos/seed/hotel-family-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 11, RoomTypeId = 5, ImageUrl = "https://picsum.photos/seed/hotel-family-c/800/600", IsPrimary = false, SortOrder = 3 },
                new RoomImage { Id = 12, RoomTypeId = 6, ImageUrl = "https://picsum.photos/seed/hotel-penthouse-a/800/600", IsPrimary = true, SortOrder = 1 },
                new RoomImage { Id = 13, RoomTypeId = 6, ImageUrl = "https://picsum.photos/seed/hotel-penthouse-b/800/600", IsPrimary = false, SortOrder = 2 },
                new RoomImage { Id = 14, RoomTypeId = 6, ImageUrl = "https://picsum.photos/seed/hotel-penthouse-c/800/600", IsPrimary = false, SortOrder = 3 });

            modelBuilder.Entity<RoomPrice>().HasData(
                new RoomPrice { Id = 7, RoomTypeId = 3, Name = "Giá cuối tuần Suite", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 3000000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 8, RoomTypeId = 4, Name = "Giá cuối tuần Villa", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 4800000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 9, RoomTypeId = 5, Name = "Giá mặc định Family", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 3200000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 10, RoomTypeId = 5, Name = "Giá cuối tuần Family", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 3800000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 11, RoomTypeId = 6, Name = "Giá mặc định Penthouse", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 6000000, PriceType = "DEFAULT", Priority = 0, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 12, RoomTypeId = 6, Name = "Giá cuối tuần Penthouse", StartDate = new DateTime(2026, 01, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 12, 31, 0, 0, 0, DateTimeKind.Utc), Price = 7200000, PriceType = "WEEKEND", Priority = 10, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 13, RoomTypeId = 4, Name = "Giá nghỉ lễ Quốc khánh 2/9", StartDate = new DateTime(2026, 09, 01, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2026, 09, 04, 0, 0, 0, DateTimeKind.Utc), Price = 5200000, PriceType = "HOLIDAY", Priority = 20, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) },
                new RoomPrice { Id = 14, RoomTypeId = 3, Name = "Giá cao điểm Tết Dương lịch", StartDate = new DateTime(2026, 12, 28, 0, 0, 0, DateTimeKind.Utc), EndDate = new DateTime(2027, 01, 03, 0, 0, 0, DateTimeKind.Utc), Price = 3500000, PriceType = "SPECIAL", Priority = 20, Status = "ACTIVE", CreatedAt = new DateTime(2026, 09, 17, 02, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<Booking>().HasData(
                new Booking { Id = 5, BookingCode = "BK20260918005", CustomerName = "Huỳnh Văn E", CustomerPhone = "0911222333", CheckInDate = new DateTime(2026, 09, 18, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 21, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 3000000, Status = "CONFIRMED", Note = "Khách du lịch Hà Nội", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 6, BookingCode = "BK20260920006", CustomerName = "Võ Thị F", CustomerPhone = "0977888999", CheckInDate = new DateTime(2026, 09, 20, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 2000000, Status = "CONFIRMED", Note = "", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 7, BookingCode = "BK20260922007", CustomerName = "Đặng Minh G", CustomerPhone = "0933111222", CheckInDate = new DateTime(2026, 09, 22, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 25, 0, 0, 0, DateTimeKind.Utc), AdultCount = 4, ChildCount = 2, TotalPrice = 9600000, Status = "CONFIRMED", Note = "Gia đình có trẻ em, cần nôi", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 8, BookingCode = "BK20260926008", CustomerName = "Bùi Văn H", CustomerPhone = "0944555666", CheckInDate = new DateTime(2026, 09, 26, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 09, 28, 0, 0, 0, DateTimeKind.Utc), AdultCount = 3, ChildCount = 0, TotalPrice = 12000000, Status = "CHECKED_IN", Note = "Mừng kỷ niệm", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 9, BookingCode = "BK20260930009", CustomerName = "Trịnh Thị I", CustomerPhone = "0966777888", CheckInDate = new DateTime(2026, 09, 30, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 02, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 3000000, Status = "PENDING", Note = "", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 10, BookingCode = "BK20261006010", CustomerName = "Ngô Minh K", CustomerPhone = "0922333444", CheckInDate = new DateTime(2026, 10, 06, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 09, 0, 0, 0, DateTimeKind.Utc), AdultCount = 6, ChildCount = 3, TotalPrice = 30000000, Status = "CONFIRMED", Note = "Hội nghị khách hàng", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 11, BookingCode = "BK20261010011", CustomerName = "Dương Văn L", CustomerPhone = "0911000111", CheckInDate = new DateTime(2026, 10, 10, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 13, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 7500000, Status = "CONFIRMED", Note = "", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 12, BookingCode = "BK20261015012", CustomerName = "Mai Thị M", CustomerPhone = "0900222333", CheckInDate = new DateTime(2026, 10, 15, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 18, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 1, TotalPrice = 4500000, Status = "PENDING", Note = "Khách quen", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) },
                new Booking { Id = 13, BookingCode = "BK20260930013", CustomerName = "Trần Văn X", CustomerPhone = "0900123456", CheckInDate = new DateTime(2026, 09, 30, 0, 0, 0, DateTimeKind.Utc), CheckOutDate = new DateTime(2026, 10, 01, 0, 0, 0, DateTimeKind.Utc), AdultCount = 2, ChildCount = 0, TotalPrice = 1000000, Status = "CANCELLED", Note = "Khách hủy do thay đổi lịch", CreatedAt = new DateTime(2026, 09, 17, 03, 00, 00, DateTimeKind.Utc) });

            modelBuilder.Entity<BookingRoom>().HasData(
                new BookingRoom { Id = 5, BookingId = 5, RoomId = 3, UnitPrice = 1000000, TotalPrice = 3000000 },
                new BookingRoom { Id = 6, BookingId = 6, RoomId = 4, UnitPrice = 1000000, TotalPrice = 2000000 },
                new BookingRoom { Id = 7, BookingId = 7, RoomId = 21, UnitPrice = 3200000, TotalPrice = 9600000 },
                new BookingRoom { Id = 8, BookingId = 8, RoomId = 23, UnitPrice = 6000000, TotalPrice = 12000000 },
                new BookingRoom { Id = 9, BookingId = 9, RoomId = 5, UnitPrice = 1500000, TotalPrice = 3000000 },
                new BookingRoom { Id = 10, BookingId = 10, RoomId = 19, UnitPrice = 4000000, TotalPrice = 12000000 },
                new BookingRoom { Id = 11, BookingId = 10, RoomId = 24, UnitPrice = 6000000, TotalPrice = 18000000 },
                new BookingRoom { Id = 12, BookingId = 11, RoomId = 17, UnitPrice = 2500000, TotalPrice = 7500000 },
                new BookingRoom { Id = 13, BookingId = 12, RoomId = 7, UnitPrice = 1500000, TotalPrice = 4500000 },
                new BookingRoom { Id = 14, BookingId = 13, RoomId = 11, UnitPrice = 1000000, TotalPrice = 1000000 });

            foreach (var property in modelBuilder.Model
                .GetEntityTypes()
                .SelectMany(t => t.GetProperties())
                .Where(p =>
                    p.ClrType == typeof(DateTime) ||
                    p.ClrType == typeof(DateTime?)))
            {
                property.SetColumnType("timestamptz");
            }
        }
    }
}
