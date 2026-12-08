# Agyapa Tiles

Premium e-commerce storefront and admin back office for **Agyapa Tiles**: browse, buy, and track tiles online.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Supabase (Postgres, Auth, Storage) · Node.js route handlers & server actions.

## What's inside

| Area | Highlights |
| --- | --- |
| **Storefront** | Scroll-driven hero, sticky storytelling, bento collections, product carousel, tile calculator, animated order-tracking preview. Apple-style type, glass surfaces, spring motion, `prefers-reduced-motion` respected. |
| **Shop** | Category / finish / search / sort filters, product pages with gallery views and live box maths, slide-in bag with free-delivery progress. |
| **Checkout & tracking** | Guest checkout (no account needed). Prices & stock are re-checked in the database. Order number + email tracking page with a live timeline. |
| **Accounts** | Supabase Auth sign-up / sign-in; customers see their orders and timelines. |
| **Admin** (`/admin`) | KPI dashboard & revenue chart, orders (filter, search, status + tracking message + payment status), products CRUD with photo upload, categories CRUD, customers, store settings (phone, address, delivery fee and free-delivery threshold), sign out. |
| **Visuals** | Every tile has a procedurally generated surface (marble, terrazzo, wood, chevron, zellige, …) in brand colours, so the catalogue looks rich before photography exists. Upload a photo on any product to replace it. |

Brand: primary **red `#B83430`**, secondary **gray** ramp, white background. Tokens live in `app/globals.css`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Without Supabase keys the storefront shows a built-in sample catalogue so the site never renders empty, but accounts, checkout persistence and `/admin` require Supabase. There is no demo or bypass admin account: `/admin` always requires signing in as a user whose `profiles.role` is `admin`.

## Go live with Supabase

1. Create a Supabase project dedicated to Agyapa Tiles.
2. In the SQL Editor run `supabase/setup.sql` (schema, security, functions, settings), then `supabase/seed.sql` (the 1,050-product inventory in 11 categories). Both are safe to re-run; the seed never overwrites products you have already edited.
3. Copy `.env.example` → `.env.local` and fill in the URL and anon/publishable key.
4. In **Authentication → Providers → Email**, decide whether to require email confirmation.
5. Sign up on `/login`, then promote yourself:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
6. Visit `/admin`.

### Security model

- All tables have Row Level Security. Customers only read their own orders; admins are identified by `profiles.role = 'admin'`, and users cannot change their own role.
- Orders are created only through the `create_order()` Postgres function (security definer). It ignores client prices, reads them from `products`, checks stock under a row lock, decrements stock, and logs the first tracking event.
- Guest tracking goes through `track_order(number, email)`; both must match.
- Admin status changes go through `admin_update_order()`, which re-checks `is_admin()`, restocks on cancellation (once), and appends a timeline event.
- `proxy.ts` refreshes the session and redirects unauthenticated users away from `/admin` and `/account`; every admin page and server action calls `requireAdmin()` again.

## Project layout

```
app/(shop)/…        storefront routes     app/admin/…     admin routes + server actions
app/api/orders      checkout endpoint     proxy.ts        session refresh + route guard
lib/store.ts        data layer (Supabase or demo)           lib/demo-data.ts  seed catalogue
components/ui       TileArt, motion primitives, buttons     supabase/         schema + seed
```

## Catalogue & photos

- The catalogue comes from the company inventory sheet: `python3 scripts/build-inventory.py AGYAPA.xlsx` regenerates `lib/inventory.json` (storefront fallback) and `supabase/seed.sql`. Tiles are priced **per carton**, everything else per piece. Carton coverage (m²) is an approximation inferred from tile size; check it in the admin.
- Until real photos exist, each product shows a generated preview (tile surface or a simple icon for non-tiles).
- **Photos:** Admin → Products → *Upload photos*. Name each file after the product code (e.g. `FGC66205G.jpg`) and drop in as many as you like; they attach automatically and replace the preview.

## Hubtel online payments

Checkout can offer **Pay online (Mobile Money or card)** through Hubtel's hosted checkout. The order is created first (unpaid), the customer is sent to Hubtel, and Hubtel calls `/api/payments/hubtel/callback`, which marks the order paid (and confirmed) only if the reference exists and the amount equals the order total.

1. Run the latest `supabase/setup.sql` (adds the `hubtel` payment method and the `record_payment()` function, callable only with the service-role key).
2. In Vercel → Settings → Environment Variables add: `HUBTEL_CLIENT_ID`, `HUBTEL_CLIENT_SECRET`, `HUBTEL_MERCHANT_ACCOUNT`, `HUBTEL_CALLBACK_SECRET` (a long random string, e.g. `openssl rand -hex 32`), `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Settings → API; keep it secret) and `NEXT_PUBLIC_SITE_URL` (your live URL). Then redeploy. "Pay online" appears at checkout (pre-selected) automatically once the four `HUBTEL_*` variables exist.
3. Make a small real test payment before going live.

## SEO & AI search (GEO)

- `/robots.txt` (app/robots.ts): public pages open to search engines and AI assistants (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…); admin, checkout, account, login, tracking, cart and internal search results are blocked.
- `/sitemap.xml` (app/sitemap.ts): home, shop, collections and every visible product; refreshed hourly.
- `/llms.txt`: plain-text business summary for AI assistants, built from the store settings.
- Structured data (schema.org): LocalBusiness + WebSite on the home page, Product + Breadcrumb on product pages. Titles, descriptions, canonical links and social preview images are set per page.
- Set `NEXT_PUBLIC_SITE_URL` to your real domain in Vercel so all addresses are correct. After launch, submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Analytics, search tools & reviews

All optional and switched on by Vercel environment variables (a redeploy is needed because `NEXT_PUBLIC_*` values are built into the site): `NEXT_PUBLIC_CLARITY_ID` (Microsoft Clarity; private pages are masked), `NEXT_PUBLIC_BING_VERIFICATION` and `NEXT_PUBLIC_GOOGLE_VERIFICATION` (search-tool ownership tags), `NEXT_PUBLIC_GOOGLE_REVIEW_URL` (adds "Review us on Google" in the footer and after delivery). The old `*.vercel.app` address redirects to `NEXT_PUBLIC_SITE_URL`.

## Accounts & order tracking

Checkout is guest-friendly (online payment via Hubtel only). After paying, the customer lands on the tracking page for that order and is invited to create an account or sign in with the same email; once signed in, the order is added to their account automatically (`claim_order()`, which needs the order number and email to match). "My account" lists their orders. Guests can still look an order up with order number + email.

## Next steps worth doing

- **Transactional email** (order confirmation, status changes) via a Supabase Edge Function or Resend.
- **Real product photography** and your actual contact details in `lib/config.ts`.
- Rate-limit `/api/orders` (e.g. Upstash) before launch.
