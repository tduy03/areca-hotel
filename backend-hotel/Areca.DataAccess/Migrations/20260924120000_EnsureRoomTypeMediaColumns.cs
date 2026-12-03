using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Areca.DataAccess.Migrations;

/// <summary>
/// Repairs room-type columns that are present in the current model but can be
/// absent on databases where an older/manual migration was marked as applied.
/// </summary>
[DbContext(typeof(AppDbContext))]
[Migration("20260924120000_EnsureRoomTypeMediaColumns")]
public class EnsureRoomTypeMediaColumns : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "RoomTypes"
                ADD COLUMN IF NOT EXISTS "ViewType" character varying(100) NULL;
            """);

        migrationBuilder.Sql("""
            ALTER TABLE "RoomTypes"
                ADD COLUMN IF NOT EXISTS "VR360Url" character varying(2000) NULL;
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Intentionally keep these nullable columns on rollback. Older server
        // databases may have been created without them and dropping them
        // would make the current application fail again.
        migrationBuilder.Sql("""
            ALTER TABLE "RoomTypes"
                ADD COLUMN IF NOT EXISTS "ViewType" character varying(100) NULL;
            """);

        migrationBuilder.Sql("""
            ALTER TABLE "RoomTypes"
                ADD COLUMN IF NOT EXISTS "VR360Url" character varying(2000) NULL;
            """);
    }
}
