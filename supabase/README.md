# CreatorFlow Studio cloud backend

## Architecture decision

CreatorFlow's existing public demo remains a static HTML/CSS/JavaScript application on GitHub Pages. The cloud layer is designed as an optional service, not a replacement for the existing template generator or local content library.

- **Frontend:** existing GitHub Pages demo.
- **Identity:** Supabase Auth (email/password initially).
- **Persistence:** Supabase Postgres table `public.content_packs`.
- **Authorization:** Postgres Row Level Security; every saved pack is scoped to its authenticated owner.
- **Public browser credential:** Supabase publishable key only.
- **Secrets:** Supabase secret/service-role keys must never be placed in GitHub Pages, HTML, or browser JavaScript.
- **Fallback:** if cloud configuration is absent or unavailable, the existing browser-local library remains the fallback.

## Provisioning blocker

The connected Supabase organization currently has two active free projects and has reached its two-project free-plan limit. The existing projects are unrelated to CreatorFlow, so this repository deliberately does not attach CreatorFlow data to them. A dedicated project is preferred for clean ownership, access control, backups, and acquisition due diligence.

Before connecting production, the owner must either free an existing free-project slot or approve a paid plan. Do not pause, delete, or upgrade another project without the owner's explicit decision.

## Provisioning checklist

1. Create a dedicated Supabase project named `creatorflow-studio` in `eu-west-2`.
2. Apply `supabase/migrations/202612120001_create_creatorflow_core.sql`.
3. Confirm the project is healthy and run the Supabase security/performance/health issue checks.
4. Enable email/password Auth and configure the site's allowed redirect URLs.
5. Obtain the project URL and **publishable** key from Project Settings → API Keys.
6. Put those two public values in `demo/supabase-config.js`. Never use a secret key here.
7. Load the official Supabase JS v2 browser library before `demo/cloud-sync.js`.
8. Add sign-in, sign-up, sign-out and explicit cloud-save/load controls to the UI.
9. Test two separate accounts to prove that one account cannot read, edit or delete another account's content.
10. Test sign-up confirmation, password reset, session expiry, offline fallback and mobile layout.

## Local configuration

Copy `demo/supabase-config.example.js` to `demo/supabase-config.js` only after provisioning. The actual config is intentionally not committed. The publishable key is designed for public clients; database security must come from RLS, not key secrecy.

## Cloud adapter contract

`demo/cloud-sync.js` exposes `window.CreatorFlowCloud`:
- `isConfigured()`
- `currentUser()`
- `signUp(email, password)`
- `signIn(email, password)`
- `signOut()`
- `savePack(pack)`
- `listPacks()`
- `deletePack(id)`

The adapter is not loaded by the live demo yet. It must be integrated only after a dedicated project is provisioned and account-isolation tests pass.

## Current limitations

This is the backend foundation, not a claim that cloud sync, subscriptions, payment processing, or production authentication are already live. Billing, webhook reconciliation, subscription entitlements, rate limiting, abuse controls, audit logs, backup/restore drills and operational monitoring are separate stages.
