# PantauKota

City infrastructure reporting for Bandung. Residents report potholes, broken streetlights or piled-up trash with a photo and a map location, other residents back the report, and city admins track it until it is fixed.

**Live site:** https://pantau-kota.vercel.app

![PantauKota landing page with report pins over a view of Bandung](docs/screenshots/landing.webp)

## What it does

**For residents**

- Report an issue with photos, a category and a GPS or map location.
- See open reports on a map, support them and comment.
- Get a warning when a similar report from the last 30 days exists within 50 meters.
- Follow each report from *Menunggu* (waiting) to *Diproses* (in progress) to *Selesai* (done), with notifications along the way.
- Install it on a phone as a PWA.

**For city admins**

- See totals, status distribution, top categories and a 30-day trend in one dashboard.
- Update status from the list or the map, and close a report with a note and a photo.
- Let priority sort itself: `votes × 2 + age in days`, flagged at 50, or flag a report by hand.
- Manage categories and user accounts.

| Admin dashboard | Resident home |
| :---: | :---: |
| <img src="public/images/app-admin.webp" alt="Admin dashboard with charts" width="620"> | <img src="public/images/app-warga.webp" alt="Resident home screen on a phone" width="200"> |

The landing page follows one example report from photo to fix as you scroll:

![Report journey on the landing page](docs/screenshots/journey.webp)

*Screenshots use demo data.*

## Tech stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 15 (App Router), TypeScript |
| Styling and motion | Tailwind CSS, GSAP ScrollTrigger |
| Database | PostgreSQL on Supabase, Prisma 7 |
| Auth and realtime | Supabase Auth, Supabase Realtime |
| Maps | Leaflet, React-Leaflet, OpenStreetMap |
| Images | Cloudinary |
| Charts | Recharts |
| PWA | Serwist |

## Run it locally

You need Node.js 20+, a Supabase project and a Cloudinary account.

```bash
git clone https://github.com/ZIKK23/pantau-kota.git
cd pantau-kota
npm install
cp .env.example .env   # then fill in the values
npx prisma generate
npx prisma db push     # creates the tables in an empty database
npm run dev
```

Open http://localhost:3000.

For realtime notifications, run `prisma/supabase-init.sql` in the Supabase SQL editor.

`npm run seed` adds demo reports and accounts. **It first deletes every report, vote, comment and notification in the target database**, so only run it on a database you can reset.
