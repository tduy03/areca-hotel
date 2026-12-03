# Areca Hotel — Hotel Management System

A full-stack hotel management system consisting of a **customer booking website** and an **admin dashboard**. The project follows a separated Frontend / Backend architecture and communicates over REST APIs.

> This is a monorepo containing both FE and BE, merged from two separate repositories while **preserving the complete Git commit history**.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Author](#author)

---

## Overview

**Areca Hotel** serves two groups of users:

- **Customers**: browse rooms, view details, book rooms, pay online, read news, explore the gallery, and submit contact requests.
- **Staff / Administrators**: manage rooms, room types, pricing, room calendar, bookings, customers, inventory, departments, users, permissions, notifications, and website content.

The backend provides secure RESTful APIs with JWT authentication (plus optional Keycloak SSO), PayOS online payments, asynchronous notifications via RabbitMQ (email/SMS), and Redis caching.

## Features

### Customer Website

- Home, About, Services, and Gallery pages
- Room listing and room detail pages (with 360° images)
- Room booking, cart, checkout, and booking result lookup
- Online payment via **PayOS** (QR code)
- News / blog with comments
- Contact form and inquiries
- Dynamic content (About, FAQ, Services, Gallery, etc.) managed from the admin panel
- Responsive UI optimized for mobile

### Admin Dashboard

| Module | Capabilities |
|---|---|
| Dashboard | Revenue, bookings, and occupancy statistics |
| Bookings | Listing, details, check-in / check-out, payment status |
| Customers | Customer profiles and booking history |
| Rooms | Rooms, room types, amenities, and images |
| Room Calendar | Booking calendar by date |
| Room Prices | Hourly/daily pricing with flexible configuration |
| Operations | Inventory, supplies, vouchers, extra services, breakfast |
| HR | Departments, users, roles, and permissions |
| Notifications | Booking notifications and email/SMS delivery status |
| Activity Logs | System activity and audit history |
| Settings | Website, SMTP, PayOS, bank account, and page content configuration |

## Architecture

```
┌─────────────────────────────┐        ┌──────────────────────────────────┐
│        Frontend (SPA)       │        │          Backend (API)           │
│  React + TypeScript + Vite  │  HTTP  │        ASP.NET Core 8            │
│  Redux-Saga + Ant Design    │ ─────► │  Controllers → Services → Repo   │
└─────────────────────────────┘  REST  └──────────────┬───────────────────┘
                                                      │
                     ┌────────────────────────────────┼─────────────────────────────┐
                     │                                │                             │
              ┌──────▼──────┐                  ┌──────▼──────┐               ┌──────▼──────┐
              │ PostgreSQL  │                  │    Redis    │               │  RabbitMQ   │
              │  (EF Core)  │                  │   (cache)   │               │ (email/SMS) │
              └─────────────┘                  └─────────────┘               └─────────────┘
                                                      │
                                            ┌─────────▼─────────┐
                                            │  PayOS / Keycloak │
                                            └───────────────────┘
```

## Tech Stack

### Backend

| Component | Technology |
|---|---|
| Framework | .NET 8, ASP.NET Core Web API |
| ORM | Entity Framework Core 8 |
| Database | PostgreSQL 16 (Npgsql) |
| Authentication | JWT Bearer, Keycloak SSO |
| Cache | Redis (StackExchange.Redis) |
| Message Queue | RabbitMQ |
| Payment | PayOS SDK |
| API Docs | Swagger / OpenAPI |
| Other | Docker, Docker Compose, Jenkins |

### Frontend

| Component | Technology |
|---|---|
| Framework | React 17, TypeScript 4.9 |
| Build Tool | Vite 4 |
| UI | Ant Design 5, Tailwind CSS 3, SCSS |
| State Management | Redux, Redux-Saga, Redux-Persist |
| Routing | React Router 5 |
| HTTP Client | Axios |
| Other | Swiper, Pannellum (360° images), AOS, Jest |

## Project Structure

```
areca-hotel/
├── backend-hotel/
│   ├── Areca/                  # ASP.NET Core Web API (controllers, middleware, workers)
│   ├── Areca.Business/         # Business logic, services, notifications
│   ├── Areca.DataAccess/       # DbContext, repositories, EF migrations
│   ├── Areca.Entities/         # Entities, DTOs, enums
│   ├── ArecaHotel.sln
│   ├── docker-compose.yml      # PostgreSQL + Redis + RabbitMQ
│   └── Dockerfile
├── frontend-hotel/
│   ├── src/
│   │   ├── pages/              # Public pages
│   │   ├── modules/admin/      # Admin dashboard
│   │   ├── components/         # Shared UI components
│   │   ├── services/           # API clients
│   │   ├── store/              # Redux store and sagas
│   │   └── assets/             # Images and styles
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── .gitignore
└── README.md
```

## Requirements

- [.NET SDK 8.0+](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) with Yarn or npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommended for PostgreSQL/Redis/RabbitMQ)
- Git

## Getting Started

### 1. Backend

```bash
cd backend-hotel

# Create local configuration from the template
cp Areca/appsettings.Example.json Areca/appsettings.json
# Open Areca/appsettings.json and fill in DB, JWT, PayOS, SMTP settings...

# Start PostgreSQL, Redis, and RabbitMQ
docker compose up -d

# Restore dependencies and update the database
dotnet restore
dotnet ef database update --project Areca.DataAccess --startup-project Areca

# Run the API
dotnet run --project Areca
```

- API: `http://localhost:5214`
- Swagger: `http://localhost:5214/swagger`
- HTTPS: `https://localhost:7196`

> A default admin account (`admin`) is seeded in the `SeedAuthData` migration. The password is stored as a hash — see the migration for details or create a new user through the seed.

### 2. Frontend

```bash
cd frontend-hotel

# Install dependencies
yarn install
# or: npm install

# Configure the API endpoint
cp .env.example .env

# Start the dev server
yarn dev
```

- Frontend: `http://localhost:5173`
- By default it calls the API at `http://localhost:5214` (override with `VITE_APP_API_DNS` / `VITE_DEV_API_TARGET`).

### 3. Docker (optional)

```bash
cd backend-hotel
docker compose up -d
```

## Configuration

Sensitive values are **never committed** to the repository. `Areca/appsettings.json` is listed in `.gitignore`; only the template `Areca/appsettings.Example.json` is tracked.

Main configuration groups:

| Key | Description |
|---|---|
| `ConnectionStrings:DefaultConnection` | PostgreSQL connection |
| `Redis:ConnectionString` | Redis connection |
| `Jwt:Key/Issuer/Audience` | JWT configuration |
| `Keycloak:*` | Keycloak SSO (optional) |
| `PayOS:*` | PayOS payment gateway |
| `Smtp:*` | Email notifications |
| `RabbitMQ:*` | Notification queue |

## API Documentation

After starting the backend, open Swagger UI:

```
http://localhost:5214/swagger
```

Main API groups:

- `/api/auth` — login, logout, token refresh
- `/api/admin/*` — administration (bookings, rooms, customers, users, ...)
- `/api/public/*` — public website APIs (rooms, content, bookings)
- `/api/website-settings` — website configuration

## Security

- All secrets have been removed from source code and **purged from Git history**.
- The real configuration file (`appsettings.json`) exists only in the local environment.
- For deployment, prefer environment variables or a secret manager over configuration files.
- When cloning the repo, create `appsettings.json` from the template before running the backend.

## Author

**Duy (tduy03)** — Backend & Frontend Developer

- GitHub: [@tduy03](https://github.com/tduy03)
- Email: [dinhtuanduy1@gmail.com](mailto:dinhtuanduy1@gmail.com)

---

If you find this project useful, please ⭐ the repository!
