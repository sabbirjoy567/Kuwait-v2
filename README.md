# Mazaya - Kuwait E-Commerce Platform

A full-featured e-commerce platform built with Next.js 16, Prisma, and PostgreSQL.

## Features

- 🛍️ Product catalog with categories (Shawarma, Kebabs, Grills, Hummus, Falafel, Desserts, Beverages)
- 🛒 Shopping cart with guest checkout
- ⭐ Product reviews and ratings
- 👤 User authentication (login/register)
- 📦 Order management with Kuwait governorate & city selection
- 📊 Admin dashboard with sales analytics
- 👥 User dashboard with order history
- 📱 Fully responsive design

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/sabbirjoy567/Kuwait.git
   cd Kuwait
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database URL
   ```

4. Push database schema:
   ```bash
   bun run db:push
   ```

5. Seed the database:
   ```bash
   # Visit http://localhost:3000/api/seed after starting the app
   ```

6. Start the development server:
   ```bash
   bun run dev
   ```

## Default Users

- **Admin**: admin@mazaya.com / admin123
- **Customer**: customer@mazaya.com / customer123

## License

MIT
