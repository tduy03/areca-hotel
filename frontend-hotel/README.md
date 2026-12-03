# Areca Hotel — Frontend

Website đặt phòng và trang quản trị của hệ thống **Areca Hotel**, xây dựng bằng **React 17 + TypeScript + Vite**.

> Tài liệu đầy đủ về kiến trúc, tính năng và hướng dẫn chạy toàn hệ thống: xem [README gốc](../README.md).

## Công nghệ

- React 17, TypeScript 4.9
- Vite 4
- Ant Design 5, Tailwind CSS 3, SCSS
- Redux, Redux-Saga, Redux-Persist
- React Router 5, Axios
- Swiper, Pannellum (ảnh 360°), AOS
- Jest (testing)

## Cấu trúc chính

```
src/
├── pages/              # Trang public: Home, Rooms, Room Detail, News, About, Contact, Cart, Checkout...
├── modules/
│   ├── admin/pages/    # Dashboard, Bookings, Customers, Rooms, Calendar, Prices, Operations, Users...
│   └── site-info/      # Thông tin website, branding
├── components/         # Header, Footer, UI dùng chung
├── services/           # API clients
├── store/              # Redux store, actions, sagas, reducers
└── assets/             # Hình ảnh, styles
```

## Chạy nhanh

```bash
# Cài dependencies
yarn install
# hoặc: npm install

# Cấu hình API
cp .env.example .env
# Sửa VITE_APP_API_DNS / VITE_DEV_API_TARGET nếu backend chạy ở địa chỉ khác

# Chạy dev server
yarn dev
```

- Frontend: `http://localhost:5173`
- Mặc định gọi API tại `http://localhost:5214`

## Build production

```bash
yarn build
```

Thư mục output: `dist/`.

## Biến môi trường

| Biến | Mô tả |
|---|---|
| `VITE_APP_API_DNS` | Địa chỉ API backend |
| `VITE_DEV_API_TARGET` | API target cho Vite dev proxy |
