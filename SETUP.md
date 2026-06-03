# Mazaya - Kuwait Food Delivery Store

## Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Push database schema
bun run db:push

# 3. Start development server
bun run dev
```

The app will be available at `http://localhost:3000`

## Demo Accounts

| Role     | Email              | Password      |
|----------|--------------------|---------------|
| Customer | ahmed@example.com  | customer123   |
| Admin    | admin@mazaya.kw    | admin123      |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Database**: SQLite via Prisma ORM
- **State**: Zustand (auth, cart, UI stores)
- **Icons**: Lucide React
- **Toasts**: Sonner

## Features

- Browse menu by categories
- Product detail with reviews & related products
- Cart sidebar with quantity controls
- Guest checkout (no login required)
- Kuwait governorate & area selector
- KWD currency with 3 decimal places
- User dashboard (orders & profile)
- Admin dashboard (stats, orders, products management)
- Responsive design (mobile-first)
- Demo data auto-seeded on first visit

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main SPA page (all views)
│   ├── layout.tsx            # Root layout
│   └── api/                  # API routes
│       ├── auth/             # Login & Register
│       ├── categories/       # Categories CRUD
│       ├── products/         # Products CRUD
│       ├── orders/           # Orders CRUD
│       ├── reviews/          # Reviews CRUD
│       ├── admin/stats/      # Admin dashboard stats
│       ├── seed/             # Auto-seed on first load
│       └── users/[id]/       # User profile update
├── components/
│   ├── store/                # Store UI components
│   ├── admin/                # Admin dashboard
│   ├── dashboard/            # User dashboard
│   └── ui/                   # shadcn/ui components
├── store/                    # Zustand stores
│   ├── auth-store.ts         # Auth state (persisted)
│   ├── cart-store.ts         # Cart state (persisted)
│   └── ui-store.ts           # UI/view routing state
└── lib/
    ├── db.ts                 # Prisma client singleton
    └── utils.ts              # cn() utility
```
