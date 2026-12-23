# Thinkaroo Online Store (`thinkaroo.in`)

Cute, aesthetic stationery e-commerce store built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase**, **Razorpay (INR)**, and **Thinku AI**.

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Add your exact logo file (transparent PNG/SVG from the Brand Kit, unmodified) at:
   ```
   public/images/thinkaroo-logo.png
   ```
4. Fill in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to browser)
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET` (server-only)
   - `RAZORPAY_WEBHOOK_SECRET` (server-only)
   - `GEMINI_API_KEY` (server-only, for Thinku AI)
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally, `https://thinkaroo.in` in prod)

5. Run the development server:
   ```bash
   npm run dev
   ```

## 2. Supabase Database & Security Setup

1. Run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
   - Enables **Row-Level Security (RLS)** on every table.
   - Creates `profiles`, `categories`, `products`, `product_variants`, `product_images`, `wishlists`, `coupons`, `orders`, `order_items`, `refunds`, `home_banners`, and `audit_logs`.
2. In Supabase **Authentication → Providers**, disable public signups only if you want invite-only overall, OR keep customer signups enabled while keeping admin accounts invite-only via SQL role promotion:
   ```sql
   -- Promote an existing invited user to owner (run in Supabase SQL Editor)
   update public.profiles set role = 'owner' where email = 'you@thinkaroo.in';
   -- Or staff (products & orders only):
   update public.profiles set role = 'staff' where email = 'staff@thinkaroo.in';
   ```
3. Enable **TOTP Multi-Factor Authentication (2FA)** for every `owner` and `staff` account. `/admin` enforces `aal2` automatically once enrolled.
4. Create a Supabase Storage bucket named `product-images` (public read, admin-only write).

## 3. Razorpay Setup (INR)

1. Use **Test Mode** keys (`rzp_test_...`) while testing UPI, cards, and netbanking.
2. Configure a Razorpay webhook pointing to:
   ```
   https://thinkaroo.in/api/webhooks/razorpay
   ```
   Subscribe to `payment.captured` and set the same secret in `RAZORPAY_WEBHOOK_SECRET`.
3. All prices, coupon discounts, shipping (`₹69`, free over `₹699`), and stock checks are computed on the server in `src/app/api/checkout/create-order/route.ts`.

## 4. Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Add all environment variables from `.env.example` (use **Live** Razorpay keys for production).
4. Set custom domain to `thinkaroo.in`.

## 5. Backups

- Enable **Daily Automated Backups** (and Point-in-Time Recovery if on Pro) in your Supabase project settings.
- Periodically export the Postgres schema & data using `pg_dump` or Supabase CLI (`supabase db dump`).
- Keep a versioned copy of product & banner images stored in Supabase Storage.
