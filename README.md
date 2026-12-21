# BuildOps OS — Construction & Field Operations Platform

A full-stack construction operations, crew time-tracking, payroll, and project profitability SaaS built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **PostgreSQL (Prisma ORM)**.

**Live Demo:** [https://buildops-os.vercel.app](https://buildops-os.vercel.app)

> **Security Note:** Authentication is enabled by default (`scrypt` salted password hashing, `httpOnly` session cookies, sliding-window login rate limiting, and `401` API guards). No credentials or `.env` files are committed to this repository.

## Key Features
- **Cinematic Construction Landing Page:** 5-stage scroll-driven visual progression (`public/cinema/stage-1..5`).
- **Projects, Buildings & Floor Budgets:** Strict floor validation (`1..building.floors`), task estimation, and Smart Task Handoff (`Completed Early` / `Skip & Pause`).
- **Live Crew & Time Tracking:** Task-required clock-in guard, continuous shift resume, separate break tracking, auto clock-out on completed hours or exhausted floor budgets, and Admin/PM unlocks.
- **Payroll & Profitability Modules:** Shift-based payroll with 1.5x overtime, paid leaves, CSV exports, printable pay slips, and contract vs. labor/material/equipment/subcontractor profitability analytics.
- **Server-Side Security:** `httpOnly` session cookies, `scrypt` password hashing, rate-limited `/api/auth/login`, `401 Unauthorized` locks on `/api/workspace` & `/api/workspace/mutate`, and HTTP security headers.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `DATABASE_URL` (PostgreSQL) plus seed passwords (`SEED_ADMIN_PASSWORD`, `SEED_MANAGER_PASSWORD`, `SEED_OPERATOR_PASSWORD`) if seeding a fresh local database.
3. Push schema & run dev server:
   ```bash
   npx prisma db push
   npm run dev
   ```
