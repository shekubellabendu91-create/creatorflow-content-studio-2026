# Security, Privacy and Compliance Readiness

Last reviewed: 2026-12-13  
This document records current controls and open work. It is not a security certification or legal opinion.

## Controls currently visible in the repository
- Supabase browser client uses a publishable key, not a service-role key.
- Supabase Auth is used for optional account identity.
- Content-pack data uses owner-scoped Row Level Security.
- Buyer Hunter CRM tables use owner-scoped RLS and child-row ownership checks.
- Cloud save/list/delete operations require an authenticated user.
- AI generation is called through a server-side Cloudflare Worker rather than exposing a model API key in browser code.
- AI endpoint has request validation, CORS origin restrictions, payload limits, rate limiting and response quality validation, according to the deployed Worker implementation.
- Primary content generator renders output as text.

## Open security and compliance work
1. Complete a secret scan of all repository history, not only current files.
2. Review the public repository and remove accidental credentials; rotate any exposed secret immediately.
3. Verify exact production CORS origins and reject unneeded origins.
4. Verify rate-limit behavior under normal and abusive traffic.
5. Test Supabase RLS with two separate users and anonymous requests.
6. Confirm password reset, email confirmation, session expiry and account deletion flows.
7. Review data collection, retention, export and deletion behavior.
8. Publish privacy notice and terms that accurately describe Supabase and Cloudflare processing.
9. Review applicable privacy obligations for target markets with qualified counsel.
10. Configure backup schedule and prove a restore from backup.
11. Add dependency and vulnerability scanning to CI.
12. Conduct an independent security review before claiming production security readiness.

## Data minimization
AI generation should contain only fields needed to generate the pack: topic, platform, tone and optional brand/audience context. Do not submit customer passwords, payment information or unnecessary personal data to the AI endpoint.

## Incident handling
A production runbook should identify:
- How to disable the AI endpoint if abuse or unexpected cost occurs.
- How to rotate Cloudflare and Supabase credentials.
- How to roll back a broken GitHub Pages deployment.
- How to notify affected users if personal data is compromised.
- Who owns each response task after an acquisition.

## Claims not to make
Do not claim SOC 2, ISO 27001, GDPR certification, penetration testing, 99.9% uptime, backup restoration, or complete production readiness unless independently evidenced.
