Update the delete-account confirmation dialog copy in `src/components/TopBar.tsx` to accurately reflect server behavior (subscription is auto-cancelled).

**Change**

In `TopBar.tsx`, replace the `AlertDialogDescription` text:

From:
> This permanently deletes your account and all your saved patterns. This action cannot be undone. If you have an active subscription, cancel it first from "Manage subscription".

To:
> This permanently deletes your account, all your saved patterns, and cancels any active subscription. This action cannot be undone.

No logic or backend changes — copy-only update.