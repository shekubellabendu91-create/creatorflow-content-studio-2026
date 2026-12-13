# Operations and Release Runbook

Last reviewed: 2026-12-13

## Release procedure
1. Make a focused change in a feature branch or reviewed commit.
2. Run npm test.
3. Run node --check on every browser JavaScript file.
4. Review the diff for secrets, unsafe HTML insertion and accidental production configuration changes.
5. Merge only after checks pass.
6. Verify quality and Pages deployment workflows finish successfully.
7. Open the live demo on desktop and Android and test the changed workflow.
8. Record commit SHA, deployment run, test result and known limitations.

## Rollback
1. Identify the last known good commit from GitHub Actions.
2. Revert the faulty commit through a reviewed Git operation.
3. Verify quality checks and Pages deployment.
4. Confirm the live URL returns to the expected release.
5. Record incident cause and corrective action.

## Service dependencies
- GitHub Pages: static frontend hosting.
- Cloudflare Workers: optional AI endpoint.
- Cloudflare Workers AI: model inference, subject to model availability, usage limits and account terms.
- Supabase Auth and Postgres: optional accounts and cloud library.

The static deterministic generator should remain available if optional cloud services fail.

## Operational metrics to add before public SaaS launch
- Frontend and Worker availability.
- AI request success/failure/timeout rate.
- AI latency and per-request cost.
- Rate-limit events and abuse signals.
- Authentication and cloud-save failures.
- Database size, backup status and restore test date.
- Support requests and time to resolution.

No uptime target should be advertised until monitoring exists and a sufficient measurement period has been collected.
