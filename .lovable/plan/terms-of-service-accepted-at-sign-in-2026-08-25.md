# Terms of Service accepted at sign-in

Add a Patterra statute (Terms of Service & Privacy Notice) that users accept by signing in, shown in the language currently selected in the app.

## What the user sees

- Under the sign-in buttons (email code and Google), a small line: "By continuing, you agree to the Patterra Terms of Service and Privacy Notice." Both are links that open the statute.
- A new `/terms` page renders the full statute in the currently chosen language (English, Polish, German, Spanish), with a language note and last-updated date.
- A quiet "Terms" link in the settings menu (desktop and mobile) and in the footer areas of the marketing pages.

## Statute content (all 4 languages)

Sections:
1. Who runs Patterra — Wojciech Gruszecki, contact wojtek.gruszecki@gmail.com.
2. The service — free and premium plans, chart editor, saved patterns, beta features may change.
3. Your account — email code or Google sign-in, one account per person, you are responsible for it.
4. Your content — you keep ownership of the charts you create.
5. **Access to your saved work** — explicit clause: charts, chart names, canvas settings and account metadata are stored on Patterra servers; the operator (and technical service providers hosting the database) can access, view and open saved charts for operating the service, support, abuse prevention, debugging, and improving features; content is never sold and never published or shared publicly without consent.
6. Acceptable use — no illegal, infringing, or abusive content; no attempts to break the service.
7. Payments — premium billing via Stripe, renewal and cancellation, no refunds beyond statutory rights.
8. Free plan limits — 3 editable saved patterns; older patterns become read-only.
9. Data & privacy — what is collected (email, sign-in times, charts, subscription status, contact messages), why, retention, account deletion removes charts, EU/GDPR rights (access, correction, deletion, objection), contact address for requests.
10. Termination and account deletion.
11. Liability — service provided as-is, beta features, limitation of liability as far as law allows.
12. Changes to the statute — notice by updating the date; continued use means acceptance.
13. Governing law (Poland) and contact.

## Technical notes

- Statute text lives in a new `src/lib/legal.ts` keyed by `Language`, using the existing `useI18n()` selection — no new translation infrastructure.
- New route `src/routes/terms.tsx` renders the text for the active language, with its own head() title/description and a language switch hint; add it to `src/routes/sitemap[.]xml.ts`.
- `src/components/AuthDialog.tsx` gains the consent line with links (opens `/terms` in a new tab so the sign-in flow is not interrupted); new i18n keys `auth.consentNotice`, `legal.termsTitle`, `legal.navLabel` in `src/lib/i18n.ts` for all 4 languages.
- Links added in `TopBar.tsx` and `MobileTopBar.tsx` settings menus.
- No database or auth-config changes: acceptance is passive on sign-in, per your choice.
- The statute is informational, written in plain language; it is not legal advice and can be reviewed by a lawyer later.
