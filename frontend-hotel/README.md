# Areca Hotel — Frontend

Customer booking website and admin dashboard for the **Areca Hotel** system, built with **React 17 + TypeScript + Vite**.

> For the full architecture, features, and setup guide, see the [root README](../README.md).

## Tech Stack

- React 17, TypeScript 4.9
- Vite 4
- Ant Design 5, Tailwind CSS 3, SCSS
- Redux, Redux-Saga, Redux-Persist
- React Router 5, Axios
- Swiper, Pannellum (360° images), AOS
- Jest (testing)

## Structure

```
src/
├── pages/              # Public pages: Home, Rooms, Room Detail, News, About, Contact, Cart, Checkout...
├── modules/
│   ├── admin/pages/    # Dashboard, Bookings, Customers, Rooms, Calendar, Prices, Operations, Users...
│   └── site-info/      # Website information and branding
├── components/         # Header, Footer, shared UI
├── services/           # API clients
├── store/              # Redux store, actions, sagas, reducers
└── assets/             # Images and styles
```

## Quick Start

```bash
# Install dependencies
yarn install
# or: npm install

# Configure the API
cp .env.example .env
# Update VITE_APP_API_DNS / VITE_DEV_API_TARGET if the backend runs elsewhere

# Start the dev server
yarn dev
```

- Frontend: `http://localhost:5173`
- By default it calls the API at `http://localhost:5214`

## Production Build

```bash
yarn build
```

Output directory: `dist/`.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_APP_API_DNS` | Backend API base URL |
| `VITE_DEV_API_TARGET` | API target for the Vite dev proxy |
