# Areca Hotel — Backend

REST API backend for the **Areca Hotel** management system, built with **.NET 8 / ASP.NET Core Web API**.

> For the full architecture, features, and setup guide, see the [root README](../README.md).

## Projects

| Project | Description |
|---|---|
| **Areca** | Web API startup: JWT, authorization, Swagger, middleware, background workers |
| **Areca.Business** | Business logic and services: Auth, User, Role, Booking, Room, Payment, Notification, Cache... |
| **Areca.DataAccess** | `AppDbContext`, Generic Repository, EF Core migrations |
| **Areca.Entities** | Entities, DTOs, enums |

## Tech Stack

- .NET 8, ASP.NET Core Web API
- Entity Framework Core 8 + PostgreSQL (Npgsql)
- JWT Bearer + Keycloak SSO
- Redis, RabbitMQ
- PayOS, SMTP
- Swagger / OpenAPI
- Docker & Docker Compose

## Quick Start

```bash
# 1. Create local configuration (never commit this file)
cp Areca/appsettings.Example.json Areca/appsettings.json
# Fill in ConnectionStrings, Jwt, PayOS, SMTP... in Areca/appsettings.json

# 2. Start infrastructure
docker compose up -d

# 3. Update the database
dotnet restore
dotnet ef database update --project Areca.DataAccess --startup-project Areca

# 4. Run the API
dotnet run --project Areca
```

- API: `http://localhost:5214`
- Swagger: `http://localhost:5214/swagger`
- HTTPS: `https://localhost:7196`

## Configuration

Files containing secrets are not committed to Git:

- `Areca/appsettings.json` — ignored
- `Areca/appsettings.Example.json` — template, safe to commit

Never commit passwords, API keys, or secrets to the repository.
