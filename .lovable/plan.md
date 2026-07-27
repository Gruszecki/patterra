# Admin Dashboard Plan

Build an admin-only area at `/admin` for you (wojtek.gruszecki@gmail.com) to browse every user's saved charts and users list.

## 1. Admin role (server-verified, not email-in-code)

Create the standard `user_roles` setup so admin checks are enforced by the database, not by a client-side email string.

- Enum `app_role` = `admin | user`
- Table `public.user_roles(user_id, role)` with RLS
- `public.has_role(_user_id, _role)` security-definer function
- Seed a row: `INSERT INTO user_roles(user_id, 'admin')` for the auth user whose email = wojtek.gruszecki@gmail.com

## 2. Data access

RLS on `patterns` currently restricts to owner only. Rather than widening it, add admin-only server functions using `supabaseAdmin` after verifying the caller is admin via `has_role`:

- `listAllPatternsAdmin()` — id, name, user_id, user email (join auth.users), created_at, updated_at, config, grid, symbols, tier
- `listAllUsersAdmin()` — id, email, created_at, last_sign_in_at, pattern count, subscription tier/status
- `getUserDetailAdmin(userId)` — user meta + their patterns

All live in `src/lib/admin.functions.ts` with `.middleware([requireSupabaseAuth])`, then re-check `has_role(context.userId, 'admin')` inside the handler; throw 403 otherwise. Admin client loaded via `await import('@/integrations/supabase/client.server')` inside handler.

## 3. UI

### Entry point
`useIsAdmin()` hook wraps `has_role` check. In `TopBar` account dropdown, when admin → show extra "Admin panel" item linking to `/admin`.

### Route: `/admin` (under `_authenticated/`)
Layout with two tabs: **Charts** and **Users**.

**Charts tab**
- Responsive grid gallery of thumbnails rendered via existing `renderPatternThumbnail()`
- Each tile shows: thumbnail, name, owner email, updated date, size (rows×cols)
- Click thumbnail → lightbox modal shows large preview (bigger render, e.g. 800px max) with metadata. Does NOT open the editor.
- Filters: search by name/email, sort by newest/oldest/name

**Users tab**
- Table: email, signup date, last sign-in, plan (free/premium), # of patterns, actions
- Click a row → user detail dialog/drawer:
  - Profile info (email, id, created, last sign-in, subscription tier/status/period end)
  - Their charts as a smaller gallery (reusing the same thumbnail + lightbox)

### Extra useful info I'd add
- Dashboard header with counts: total users, total patterns, premium users, patterns created last 7 days
- Sort/filter controls on both tabs
- Copy-email button on user rows

## 4. Security

- Every admin server fn verifies role server-side (`has_role`) — never trust client
- `/admin` route also client-gates on `useIsAdmin` (UX only); real gate is the server fn 403
- No admin-only info leaks to non-admin users (hook returns false, sidebar item hidden)

## Technical notes

- New file: `src/lib/admin.functions.ts` (server fns)
- New route: `src/routes/_authenticated/admin.tsx`
- New components: `src/components/admin/ChartsGallery.tsx`, `UsersTable.tsx`, `UserDetailDialog.tsx`, `ChartLightbox.tsx`
- New hook: `src/hooks/use-is-admin.ts`
- Migration: `app_role` enum, `user_roles` table + policies + grants, `has_role` fn, insert admin row for your user
- Uses TanStack Query for data fetching, existing shadcn `Dialog`, `Tabs`, `Table` components
