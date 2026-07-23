## Goal
Add a branded email contact flow to Patterra: users can send a message from the site, you receive it at a Patterra-branded address, and you reply from your normal email app. No real-time chat; email gives you time to craft a proper response and already pushes to your phone.

## Why email first
- Your domain `notify.patterra.app` is verified and Lovable email infrastructure is healthy.
- Users write in their own time; you reply in yours.
- Your phone's mail app already gives you new-message notifications.
- Replies come from `support@patterra.app` (or similar), not your personal address.

## What we'll build
1. **Scaffold transactional/app emails**
   - Run `email_domain--scaffold_transactional_email` to create the send route, preview route, unsubscribe route, and sample template structure.
   - This is a prerequisite; we cannot send app emails without it.

2. **Contact page at `/contact`**
   - Separate TanStack route with its own SEO title/meta.
   - Form fields: name, email, subject, message.
   - Client-side validation (required, email format, max lengths).
   - Success state after sending.

3. **Email template `contact-form-submission.tsx`**
   - Sent to you (the admin) with the user's details and message.
   - Branded with Patterra colors, reply-to set to the user's email.
   - Optional: a simple confirmation template sent to the user so they know the message was received.

4. **Send route wiring**
   - POST from the contact form to the scaffolded `/lovable/email/transactional/send`.
   - Use an idempotency key to prevent duplicate sends on double-submit.
   - Rate-limit lightly per email address (e.g. one message per 60 seconds) to avoid abuse.

5. **Navigation / discovery**
   - Add a "Contact / Support" link in the footer or main menu.
   - Make it reachable from the homepage and the auth/account areas.

## Out of scope (can be added later)
- A full in-app support inbox.
- Telegram/WhatsApp/Instagram integrations.
- Admin dashboard for message history.

## User action needed
- Decide the admin receiving address (e.g. `wojciech@patterra.app`, `support@patterra.app`, or your existing Gmail).
- Confirm the public "from" name (e.g. "Patterra Support").

## Technical notes
- No new database tables needed; history lives in your email.
- We will validate inputs with Zod both client-side and server-side.
- The send route will use the existing verified Lovable email domain, so no extra DNS work is required.