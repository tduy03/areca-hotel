# Areca Hotel — Backend

Backend REST API của hệ thống quản lý khách sạn **Areca Hotel**, xây dựng trên **.NET 8 / ASP.NET Core Web API**.

> Tài liệu đầy đủ về kiến trúc, tính năng và hướng dẫn chạy toàn hệ thống: xem [README gốc](../README.md).

## Thành phần

| Project | Mô tả |
|---|---|
| **Areca** | Web API startup: JWT, phân quyền, Swagger, middleware, background workers |
| **Areca.Business** | Business logic & services: Auth, User, Role, Booking, Room, Payment, Notification, Cache... |
| **Areca.DataAccess** | `AppDbContext`, Generic Repository, EF Core migrations |
| **Areca.Entities** | Entities, DTOs, enums |

## Công nghệ

- .NET 8, ASP.NET Core Web API
- Entity Framework Core 8 + PostgreSQL (Npgsql)
- JWT Bearer + Keycloak SSO
- Redis, RabbitMQ
- PayOS, SMTP
- Swagger / OpenAPI
- Docker & Docker Compose

## Chạy nhanh

```bash
# 1. Tạo cấu hình local (không commit file này)
cp Areca/appsettings.Example.json Areca/appsettings.json
# Điền ConnectionStrings, Jwt, PayOS, SMTP... trong Areca/appsettings.json

# 2. Khởi động hạ tầng
docker compose up -d

# 3. Cập nhật database
dotnet restore
dotnet ef database update --project Areca.DataAccess --startup-project Areca

# 4. Chạy API
dotnet run --project Areca
```

- API: `http://localhost:5214`
- Swagger: `http://localhost:5214/swagger`
- HTTPS: `https://localhost:7196`

## Cấu hình

Các file chứa secret không được đưa lên Git:

- `Areca/appsettings.json` — bị ignore
- `Areca/appsettings.Example.json` — file mẫu, an toàn để commit

Không commit mật khẩu, API key hay khóa bí mật vào repository.
