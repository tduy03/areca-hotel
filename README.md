# Areca Hotel — Hotel Management System

Hệ thống quản lý khách sạn full-stack gồm **website đặt phòng** cho khách hàng và **trang quản trị** cho nhân viên. Dự án được xây dựng theo kiến trúc tách biệt Frontend / Backend, giao tiếp qua REST API.

> Đây là repository monorepo chứa cả FE và BE, được gộp từ hai repository riêng biệt và **giữ nguyên toàn bộ lịch sử commit** của từng phần.

---

## Mục lục

- [Tổng quan](#tổng-quan)
- [Tính năng](#tính-năng)
- [Kiến trúc](#kiến-trúc)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Yêu cầu môi trường](#yêu-cầu-môi-trường)
- [Hướng dẫn chạy](#hướng-dẫn-chạy)
- [Cấu hình](#cấu-hình)
- [API Documentation](#api-documentation)
- [Bảo mật](#bảo-mật)
- [Tác giả](#tác-giả)

---

## Tổng quan

**Areca Hotel** là hệ thống quản lý khách sạn đáp ứng hai nhóm người dùng:

- **Khách hàng**: tìm phòng, xem chi tiết, đặt phòng, thanh toán trực tuyến, đọc tin tức, xem thư viện ảnh và gửi liên hệ.
- **Nhân viên / Quản trị viên**: quản lý phòng, loại phòng, giá, lịch phòng, đặt phòng, khách hàng, kho, phòng ban, người dùng, phân quyền, thông báo và cấu hình website.

Backend cung cấp RESTful API bảo mật bằng JWT (hỗ trợ SSO qua Keycloak), xử lý thanh toán qua PayOS, gửi thông báo bất đồng bộ qua RabbitMQ (email/SMS) và cache bằng Redis.

## Tính năng

### Website khách hàng

- Trang chủ, giới thiệu, dịch vụ, thư viện ảnh
- Danh sách phòng và chi tiết phòng (hỗ trợ ảnh 360°)
- Đặt phòng, giỏ phòng, thanh toán và tra cứu kết quả đặt phòng
- Thanh toán trực tuyến qua **PayOS** (QR code)
- Tin tức / blog, bình luận
- Liên hệ và form đặt câu hỏi
- Nội dung động (About, FAQ, Services, Gallery...) quản lý từ admin
- Giao diện responsive, tối ưu hiển thị mobile

### Trang quản trị

| Nhóm | Chức năng |
|---|---|
| Dashboard | Thống kê doanh thu, đặt phòng, công suất phòng |
| Đặt phòng | Danh sách, chi tiết, check-in / check-out, trạng thái thanh toán |
| Khách hàng | Hồ sơ khách hàng, lịch sử đặt phòng |
| Phòng | Quản lý phòng, loại phòng, tiện nghi, ảnh |
| Lịch phòng | Xem lịch đặt phòng theo ngày |
| Giá phòng | Giá theo giờ/ngày, cấu hình giá linh hoạt |
| Vận hành | Kho, vật tư, voucher, dịch vụ bổ sung, bữa sáng |
| Nhân sự | Phòng ban, người dùng, vai trò và phân quyền |
| Thông báo | Thông báo đặt phòng, trạng thái gửi email/SMS |
| Nhật ký | Activity log, lịch sử thao tác hệ thống |
| Cấu hình | Cấu hình website, SMTP, PayOS, ngân hàng, nội dung trang |

## Kiến trúc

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

## Công nghệ sử dụng

### Backend

| Thành phần | Công nghệ |
|---|---|
| Framework | .NET 8, ASP.NET Core Web API |
| ORM | Entity Framework Core 8 |
| Database | PostgreSQL 16 (Npgsql) |
| Authentication | JWT Bearer, Keycloak SSO |
| Cache | Redis (StackExchange.Redis) |
| Message queue | RabbitMQ |
| Payment | PayOS SDK |
| API docs | Swagger / OpenAPI |
| Khác | Docker, Docker Compose, Jenkins |

### Frontend

| Thành phần | Công nghệ |
|---|---|
| Framework | React 17, TypeScript 4.9 |
| Build tool | Vite 4 |
| UI | Ant Design 5, Tailwind CSS 3, SCSS |
| State management | Redux, Redux-Saga, Redux-Persist |
| Routing | React Router 5 |
| HTTP client | Axios |
| Khác | Swiper, Pannellum (ảnh 360°), AOS, Jest |

## Cấu trúc thư mục

```
areca-hotel/
├── backend-hotel/
│   ├── Areca/                  # ASP.NET Core Web API (controllers, middleware, workers)
│   ├── Areca.Business/         # Business logic, services, notification
│   ├── Areca.DataAccess/       # DbContext, repositories, EF migrations
│   ├── Areca.Entities/         # Entities, DTOs, enums
│   ├── ArecaHotel.sln
│   ├── docker-compose.yml      # PostgreSQL + Redis + RabbitMQ
│   └── Dockerfile
├── frontend-hotel/
│   ├── src/
│   │   ├── pages/              # Các trang public
│   │   ├── modules/admin/      # Trang quản trị
│   │   ├── components/         # UI components dùng chung
│   │   ├── services/           # API clients
│   │   ├── store/              # Redux store, sagas
│   │   └── assets/             # Hình ảnh, styles
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── .gitignore
└── README.md
```

## Yêu cầu môi trường

- [.NET SDK 8.0+](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) và Yarn hoặc npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (khuyến nghị cho PostgreSQL/Redis/RabbitMQ)
- Git

## Hướng dẫn chạy

### 1. Backend

```bash
cd backend-hotel

# Tạo file cấu hình từ mẫu
cp Areca/appsettings.Example.json Areca/appsettings.json
# Mở Areca/appsettings.json và điền thông tin DB, JWT, PayOS, SMTP...

# Khởi động PostgreSQL, Redis, RabbitMQ
docker compose up -d

# Restore & cập nhật database
dotnet restore
dotnet ef database update --project Areca.DataAccess --startup-project Areca

# Chạy API
dotnet run --project Areca
```

- API: `http://localhost:5214`
- Swagger: `http://localhost:5214/swagger`
- HTTPS: `https://localhost:7196`

> Tài khoản quản trị mặc định được seed trong migration `SeedAuthData` (`admin`). Mật khẩu được lưu dưới dạng hash — xem chi tiết trong migration hoặc tạo user mới qua seed.

### 2. Frontend

```bash
cd frontend-hotel

# Cài dependencies
yarn install
# hoặc: npm install

# Cấu hình API endpoint
cp .env.example .env

# Chạy dev server
yarn dev
```

- Frontend: `http://localhost:5173`
- Mặc định gọi API tại `http://localhost:5214` (có thể đổi qua `VITE_APP_API_DNS` / `VITE_DEV_API_TARGET`).

### 3. Chạy bằng Docker (tuỳ chọn)

```bash
cd backend-hotel
docker compose up -d
```

## Cấu hình

Các giá trị nhạy cảm **không được commit** vào repository. File `Areca/appsettings.json` đã được thêm vào `.gitignore`; chỉ file mẫu `Areca/appsettings.Example.json` được lưu trong repo.

Các nhóm cấu hình chính:

| Key | Mô tả |
|---|---|
| `ConnectionStrings:DefaultConnection` | Kết nối PostgreSQL |
| `Redis:ConnectionString` | Kết nối Redis |
| `Jwt:Key/Issuer/Audience` | Cấu hình JWT |
| `Keycloak:*` | SSO Keycloak (tuỳ chọn) |
| `PayOS:*` | Thanh toán PayOS |
| `Smtp:*` | Gửi email thông báo |
| `RabbitMQ:*` | Hàng đợi thông báo |

## API Documentation

Sau khi chạy backend, truy cập Swagger UI:

```
http://localhost:5214/swagger
```

Các nhóm API chính:

- `/api/auth` — đăng nhập, đăng xuất, refresh token
- `/api/admin/*` — quản trị (bookings, rooms, customers, users, ...)
- `/api/public/*` — API công khai cho website (phòng, nội dung, đặt phòng)
- `/api/website-settings` — cấu hình website

## Bảo mật

- Toàn bộ secret đã được tách khỏi source code và **loại bỏ khỏi lịch sử Git**.
- File cấu hình thật (`appsettings.json`) chỉ tồn tại ở môi trường local.
- Khi triển khai, nên dùng biến môi trường hoặc secret manager thay vì file cấu hình.
- Nếu bạn clone repo và chạy thử, hãy tạo `appsettings.json` từ file mẫu.

## Tác giả

**Duy** — Backend & Frontend Developer

- Email: [dinhtuanduy1@gmail.com](mailto:dinhtuanduy1@gmail.com)

---

Nếu dự án hữu ích, hãy ⭐ repository để ủng hộ mình nhé!
