

## Goal
Make registration/sign-in emails contain a **6-digit code** instead of a magic link, matching the existing OTP UI in `AuthDialog`.

## Background
The frontend (`src/components/AuthDialog.tsx`) already implements the correct OTP flow:
- Calls `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`
- Verifies with `supabase.auth.verifyOtp({ email, token, type: "email" })`
- UI uses `InputOTP` for a 6-slot digit entry

The problem is purely on the **email template side** — Supabase's default templates embed `{{ .ConfirmationURL }}` (a link). We need them to embed `{{ .Token }}` (the 6-digit code).

## Plan

### 1. Set up custom auth email templates
Scaffold branded auth email templates so we control the content. This creates an `auth-email-hook` server function plus React Email templates for each auth event (signup, magic link, recovery, email change, invite, reauthentication).

### 2. Update the relevant templates to show the digit code
Modify these templates so the body prominently displays `{{ .Token }}` (the 6-digit code) and removes the magic link button/CTA:
- `signup.tsx` (new account confirmation)
- `magic-link.tsx` (returning user sign-in)
- `email-change.tsx` (if email change is ever used)
- `reauthentication.tsx` (already code-based by default)

The displayed code will be styled large and centered (e.g., monospace, letter-spaced) so it's easy to read and copy. The email body background stays white.

### 3. Apply project branding
Pull colors/typography from `src/styles.css` and apply them to the templates so emails match the app's look.

### 4. Deploy
Deploy the `auth-email-hook` function so the new templates take effect immediately.

## Prerequisite
Custom auth email templates require an email domain to be configured for the project. If no domain is set up yet, the email setup dialog will appear first; once the domain is added (DNS can verify in the background), template scaffolding proceeds.

## Files involved
- **New:** `supabase/functions/auth-email-hook/index.ts` (+ `deno.json`)
- **New:** `supabase/functions/_shared/email-templates/signup.tsx`, `magic-link.tsx`, `recovery.tsx`, `email-change.tsx`, `invite.tsx`, `reauthentication.tsx`
- **Updated:** `supabase/config.toml` (registers the new function)
- **No changes needed** in `src/components/AuthDialog.tsx` — it's already code-based.

## Result
After this is in place, registering or signing in will deliver an email containing a clearly displayed 6-digit code that the user types into the existing OTP input — no link, no redirect.

