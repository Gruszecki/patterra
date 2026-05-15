## Goal
Allow non-premium users to save up to 3 patterns (currently 1).

## Changes

1. **Database trigger** (`enforce_pattern_save_limit`)
   - Change `IF editable_count >= 1` to `>= 3`.
   - Update error message: `FREE_LIMIT: Free plan allows 3 saved patterns. Upgrade to Premium for unlimited saves.`
   - Apply via migration.

2. **`apply_subscription_change` function**
   - Already unlocks the 3 most recent on downgrade — no change needed (already aligned).

3. **Client copy** (`src/components/PatternsDialog.tsx`)
   - Update both `onUpgrade` reasons and the inline banner text from "1 saved pattern" → "3 saved patterns".
   - Update the gating checks: `editable >= 1` → `editable >= 3` (in `handleSave` and `handleSaveAsNew`).

4. **`src/lib/patterns.ts`**
   - Update `FREE_LIMIT` translated error message to "3 saved patterns".

No schema/column changes; trigger logic + user-facing strings only.
