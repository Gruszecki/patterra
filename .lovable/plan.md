# Usage Analytics: Tool & Feature Tracking

## Goal
Collect anonymous data about which tools and features people use, store it in your database, and show the results in your admin dashboard.

## What we'll track

**Tool events** (from the editor):
- Tool selected (brush, eraser, fill, select, text, ruler, guidelines)
- Canvas resize, export, pattern save

**Feature events**:
- Quick Tour opened / completed
- Sizing (grading) tab used
- Stitch Fiddle import
- Contact dialog opened
- Sign-up / sign-in

All events are **anonymous** — no user identity is stored, just the event name, an optional detail (e.g. which tool), and a timestamp. This keeps things simple and privacy-friendly.

## How it works

1. **New database table** `usage_events` (event name, detail, timestamp). Only the server can write to it; only you (admin) can read it.
2. **Lightweight tracker** in the app: events are queued in the browser and sent in small batches (every ~10 seconds or on page leave) so there's no noticeable performance cost and no flood of requests.
3. **Server function** receives the batch and stores it.
4. **Admin dashboard** gets a new "Usage" section showing:
   - Most-used tools (ranked bar list, last 7 / 30 days)
   - Feature adoption (exports, grading, Quick Tour, imports)
   - Daily event volume trend

## Privacy note
Your Terms already say the operator may access saved work to run the service. Since tracking is anonymous and about app improvement, I'll add one short sentence to the Terms mentioning anonymous usage statistics — worth a quick look when it's drafted.

## Technical details
- Migration via Lovable Cloud: `usage_events` table, RLS enabled, insert via service role only, admin read via existing `has_role` pattern.
- Client: `src/lib/analytics.ts` (browser-safe queue + `navigator.sendBeacon` fallback on unload), wired into tool selection in `index.tsx`, Quick Tour, export, import, and contact dialogs.
- Server: `trackUsageEvents` server function in a new `src/lib/analytics.functions.ts` (unauthenticated but validated: event names from a fixed allowlist, batch capped at 50, rate-limited by design).
- Admin: new section in `src/routes/admin.tsx` using the existing admin server functions pattern, with simple CSS bar charts (no new chart library).
