# CreatorFlow Studio — Technical Architecture

Last reviewed: 2026-12-13

## Product components

| Layer | Technology | Purpose | Transfer notes |
|---|---|---|---|
| Frontend | HTML, CSS, vanilla JavaScript | User interface and content workflows | Source in GitHub |
| Hosting | GitHub Pages | Static demo hosting | Buyer should redeploy in buyer-controlled account |
| Content generation | JavaScript content module | Deterministic content pack generation | Browser-side |
| AI generation | Cloudflare Worker + Workers AI binding | Optional detailed AI content pack | Buyer must redeploy under its own Cloudflare account |
| Identity | Supabase Auth | Optional email/password accounts | Auth settings and project access require transfer/recreation |
| Data | Supabase Postgres | Optional saved content packs | RLS policies; backup and restore drill pending |
| CI | GitHub Actions | Syntax checks, Node tests, Pages deployment | Workflow files in repository |

## Request and data flow
1. Visitor opens the GitHub Pages application.
2. Standard generation runs in the browser.
3. Optional AI generation sends topic, platform, tone and optional brand/audience fields to the Cloudflare Worker.
4. Worker validates the request, applies rate limiting and invokes Workers AI.
5. Optional cloud library authenticates with Supabase Auth and stores content packs in Supabase Postgres.
6. Supabase RLS scopes content-pack rows to the authenticated user.

## Secrets and trust boundaries
- Supabase publishable key is intended for browser use; it is not a service-role key.
- No Supabase service-role key belongs in browser source.
- AI provider credentials must remain in Cloudflare server-side bindings/secrets, never in browser JavaScript.
- Browser inputs and AI output are untrusted. Validate on the server and render text as text.
- A public GitHub repository exposes all committed source and configuration. Review for accidental secrets before every release.

## Deployment
- Frontend deployment is driven by .github/workflows/static.yml.
- Quality checks are driven by .github/workflows/quality.yml.
- Node >=20 is declared in package.json.
- Run npm test to execute Node's built-in test suite.
- Run node --check for browser JavaScript modules.
- Buyer must receive a deployment checklist and recreate third-party services in its own accounts.

## Known limitations
- No billing, subscription entitlements or payment reconciliation.
- No production-grade uptime or error monitoring is documented.
- No automated backup/restore drill has been verified.
- No completed two-account browser isolation test has been recorded.
- No independent penetration test or formal compliance certification.
- AI service continuity depends on Cloudflare Worker deployment, model availability, account quotas and terms.
- End-to-end customer onboarding and cloud sync still require real browser testing.

## Transfer checklist
- [ ] GitHub repository ownership transfer or agreed source-code delivery
- [ ] Cloudflare Worker source, bindings and deployment guide
- [ ] Supabase schema, migrations, policies and export
- [ ] Domain/hosting transfer or buyer redeployment
- [ ] AI model/service terms reviewed for buyer's intended use
- [ ] Third-party asset and package licence inventory
- [ ] Environment variable and secret rotation plan
- [ ] Data export, retention and deletion plan
- [ ] Restore test and rollback instructions
- [ ] Handover session and transition support scope agreed
