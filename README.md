# areca-hotel-backend

Base backend khách sạn "Areca".

## Thành phần

- **Areca** — Web API startup (đăng nhập JWT, quản trị user/role/permission, nhật ký hệ thống, Swagger)
- **Areca.Business** — Services: `AuthService`, `UserService`, `RoleService`, `ActivityLogService`, `CacheService`
- **Areca.DataAccess** — `AppDbContext` (PostgreSQL/EF Core) + `GenericRepository`
- **Areca.Entities** — Entities, DTOs, enums

## Database

- PostgreSQL `areca_hotel` (xem `Areca/appsettings.json`)
- Migration: `dotnet ef database update`