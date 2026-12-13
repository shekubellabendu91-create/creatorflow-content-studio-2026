# CreatorFlow Revenue & Buyer Hunter AI

Private owner-operated CRM and opportunity research workspace for CreatorFlow Studio.

## Live application
https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/buyer-hunter/

## Existing product
- Demo: https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/demo/
- Acquisition listing: https://sellmicrosaas.com/listing/creatorflow-studio-saas/
- Asking price: US$10,000, negotiable for a full source/IP acquisition.
- Truthful status: pre-revenue, zero paying users, US$0 MRR and revenue.

## Current capabilities
- Supabase email/password authentication.
- Owner-scoped prospect, source, research-run, draft, follow-up, outreach-event and sales tables.
- RLS on every Buyer Hunter table; child records must reference a prospect owned by the same user.
- Duplicate prevention by owner and canonical domain.
- Official-source starter research set, manual public web search handoff, prospect scoring with explanations.
- CRM filters, pipeline stages, personalized message templates, Gmail compose handoff, CSV export and confirmed-payment tracking.
- Revenue totals are grouped by currency; only confirmed payments count.

## Known limitations — not presented as complete
- Research search is manual (opens public web search); no search API key or autonomous crawler is configured.
- Draft text uses a researched template; an LLM sales-copy endpoint is not connected.
- Gmail OAuth is not connected to this static application. It opens Gmail compose; messages are never sent automatically.
- Replies and bounces are manually logged; no mailbox sync/webhook is connected.
- Daily scheduled research is not configured.
- Automated backups and retention have not been separately configured or verified.
- User must create/sign into the app and import the researched starter list; no user credentials are stored in source.

## Setup
1. Open the live app.
2. Create an account with an email you control and a strong unique password.
3. Confirm the email if Supabase requires confirmation, then sign in.
4. Select **Import sourced starter list**. The import is duplicate-safe.
5. Open each official source and validate the route and current relevance before outreach.
6. Create drafts, review them, and send manually only if appropriate.
7. Log replies, bounces, offers, meetings and follow-ups only when they actually happen.
8. Record a sale as confirmed only after payment clears; otherwise leave it pending.

The frontend uses a Supabase publishable key. Never put a service-role key or private API key in this repository.
