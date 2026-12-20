# CreatorFlow Studio cloud backend

## Architecture

CreatorFlow remains a static HTML/CSS/JavaScript application on GitHub Pages. Cloud sync is optional; the existing browser-local content library remains available.

- **Frontend:** GitHub Pages.
- **Identity:** Supabase Auth (email/password).
- **Persistence:** Supabase Postgres table `public.content_packs`.
- **Authorization:** Row Level Security restricts each account to its own packs.
- **Browser credential:** public Supabase publishable key only. Never put a secret/service-role key in browser code.
- **Fallback:** local content library remains available; cloud saving is explicit.

## Provisioned project

- Project: `creatorflow-studio`
- Region: `eu-west-2`
- Project ref: `nptbypmabxjwsebejwqo`
- API URL: `https://nptbypmabxjwsebejwqo.supabase.co`
- Database migration: `create_creatorflow_core` and `align_creatorflow_cloud_adapter` applied.
- Initial Supabase security, performance and health checks returned no warnings.

The project is on the existing free-plan allowance. Do not upgrade it without the owner's approval.

## Browser setup

The branch includes `demo/supabase-config.js` with the public project URL and publishable key. This key is intentionally public. RLS, not key secrecy, protects user data. No secret/service-role key is present.

The demo loads the official Supabase JS v2 browser library, then the config, `cloud-sync.js`, and `cloud-library.js`. The cloud library offers sign-up, sign-in, sign-out, explicit save, list/load and delete controls. Local packs are not silently uploaded or migrated.

## Auth configuration still required

Before real customer onboarding, configure Supabase Auth:
1. Set the Site URL to the deployed CreatorFlow demo origin.
2. Add the exact GitHub Pages demo URL and any approved preview URL to the allowed redirect URLs.
3. Confirm the email confirmation flow and test account creation from the deployed domain.
4. Consider password reset and support flows before public launch.

## Validation still required

- Test sign-up, email confirmation, sign-in, sign-out and session persistence in a real browser.
- Use two separate test accounts to verify that neither can read, edit or delete the other's rows.
- Verify anonymous requests cannot access content packs.
- Test cloud save/list/load/delete and the local-only fallback on desktop and mobile.
- Check browser console/network errors and re-run GitHub Actions before merging the draft PR.

The initial Supabase issue checks were clean, but this is not a substitute for end-to-end RLS tests.

## Adapter API

`demo/cloud-sync.js` exposes `window.CreatorFlowCloud`:
- `isConfigured()`
- `currentUser()`
- `signUp(email, password)`
- `signIn(email, password)`
- `signOut()`
- `savePack(pack)`
- `listPacks()`
- `deletePack(id)`

## Not included yet

Billing, webhook reconciliation, subscription entitlements, rate limiting, abuse controls, audit logs, backup/restore drills, operational monitoring and customer support workflows are separate stages. Do not represent these as implemented.


## Revenue ledger (new, migration pending)

The branch `feature/revenue-demo-and-tracking` adds `public.revenue_transactions` via migration `202612200001_create_revenue_ledger.sql`. It is owner-scoped with RLS. Browser-created records are restricted to `self_reported` and `manual`; users cannot promote their own rows to `provider_verified`. The UI has a separate synthetic demo dataset and an authenticated live ledger. Sample rows never enter the database.

**Important:** the migration must be applied and tested before the live ledger works. This is revenue recordkeeping, not payment processing. Checkout, provider webhook signature verification, idempotent event handling, refunds and subscription entitlements are not implemented. PayBox is the preferred provider to evaluate, but no PayBox API integration or payment credentials have been configured. Do not report manual entries as independently verified revenue.
