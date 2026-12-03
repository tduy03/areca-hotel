using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations;

/// <summary>
/// Ensures the per-room actual check-in/check-out columns exist.
/// Uses PostgreSQL IF NOT EXISTS because some environments already applied
/// an older/manual migration containing these columns.
/// </summary>
[DbContext(typeof(AppDbContext))]
[Migration("20260924110000_EnsureBookingRoomCheckInOutColumns")]
public class EnsureBookingRoomCheckInOutColumns : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "BookingRooms"
                ADD COLUMN IF NOT EXISTS "CheckInAt" timestamp with time zone NULL;
            """);

        migrationBuilder.Sql("""
            ALTER TABLE "BookingRooms"
                ADD COLUMN IF NOT EXISTS "CheckOutAt" timestamp with time zone NULL;
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Keep the columns during rollback. They are nullable and older server
        // databases may have created them before EF migration tracking did.
        migrationBuilder.Sql("""
            ALTER TABLE "BookingRooms"
                ADD COLUMN IF NOT EXISTS "CheckInAt" timestamp with time zone NULL;
            """);

        migrationBuilder.Sql("""
            ALTER TABLE "BookingRooms"
                ADD COLUMN IF NOT EXISTS "CheckOutAt" timestamp with time zone NULL;
            """);
    }
}
