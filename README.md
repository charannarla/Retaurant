# Global Flavors — Real-Time Restaurant App

A modern, real-time restaurant web application built with **React**, **Vite**, and **Supabase Realtime**.

Guests can browse **7 global cuisines**, switch prices to their **country's currency** (defaulting to USD `$`), reserve tables on a **live floor plan**, order directly to their **table or home**, and track order progress live — while kitchen staff manage tickets, tables, and reservations from a real-time **Kitchen / Admin Dashboard**.

## Features

- **7 Global Cuisines**: Indian, Italian, Chinese, Japanese, Mexican, American, and Mediterranean with search, meal-time, and Veg/Non-Veg filters.
- **Live Floor Plan & Reservations**: Interactive table availability (`Available`, `Reserved`, `Occupied`) with instant **Reserve → Order to Table** handoff.
- **Order to Table & Order to Home**: Slide-out cart supporting dine-in table orders and home delivery.
- **Real-Time Order Tracking**: Live step progress (`Placed → Confirmed → Preparing → Ready → Served / Delivered`).
- **Kitchen & Floor Admin Board**: 4-column Kanban order board, live sales counter, table status toggles, and reservation queue (`Seat`, `Complete`, `Cancel`).
- **Country-Based Currency Switcher**: Converts prices across 12 currencies (defaults to `USD $`, persisted in `localStorage`).
- **Dual-Mode Real-Time Engine**:
  - Uses **Supabase Postgres Realtime** when `.env` is configured.
  - Falls back automatically to **local multi-tab sync** (`BroadcastChannel` + `localStorage`) with zero setup.

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── supabase/
│   └── schema.sql            # Tables, indexes, seed data, RLS & Realtime setup
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── CartDrawer.jsx
    │   ├── Footer.jsx
    │   └── Navbar.jsx
    ├── data/
    │   ├── initialData.js
    │   └── menuData.js
    ├── lib/
    │   ├── currency.js
    │   ├── realtimeStore.js
    │   └── supabase.js
    └── pages/
        ├── HomePage.jsx
        ├── InfoPages.jsx
        ├── KitchenPage.jsx
        ├── MenuPage.jsx
        ├── OrdersPage.jsx
        └── ReservationsPage.jsx
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase (optional — for multi-device Realtime)**
   - Run `supabase/schema.sql` in your Supabase project's **SQL Editor**.
   - Copy `.env.example` to `.env` and fill in your credentials:
     ```env
     VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
     VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
     ```
   - Without `.env`, the app runs in local real-time demo mode across open browser tabs.

3. **Start the dev server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Security Note

The starter policies in `supabase/schema.sql` allow open guest and kitchen access for demo purposes. Before accepting real customer data in production, enable **Supabase Auth** and restrict write policies on `restaurant_tables`, `reservations`, and `orders`.
