# CreatorFlow Studio — Acquisition Readiness Plan

Owner: Sheku Bendu  
Last reviewed: 2026-12-13  
Status: early-stage, pre-revenue

## Executive summary
CreatorFlow Studio is a browser-based short-form content workflow for TikTok, Instagram Reels, YouTube Shorts and Facebook Reels. It creates hooks, scripts, captions, calls to action and hashtags.

This is a technical and commercial preparation document, not a valuation, audited report, security certification or claim that the company meets SureSwift Capital's acquisition criteria.

## Current verified disclosures
- Revenue: US$0.
- MRR: US$0.
- Paying customers: 0.
- Product is pre-revenue.
- Full-acquisition asking price: US$10,000, negotiable.
- Static browser application with an optional Cloudflare Workers AI endpoint and optional Supabase email authentication/cloud library.
- GitHub Actions runs automated Node tests and JavaScript syntax checks.
- Full real-user acceptance, two-account isolation tests, payment/billing tests, backup-restore drills and independent security review are not yet complete.
- No subscription billing or payment processing is implemented.
- Churn, retention, CAC, LTV, ARR, EBITDA and gross margin are not measurable because there are no paying customers.

## SureSwift fit gap
SureSwift's public materials emphasize established, profitable technology businesses with loyal recurring customers, strong cash flow and room to grow. Its published ideal SaaS profile describes approximately US$1M–5M trailing-twelve-month revenue, 10–30% annual growth and ideally EBITDA-positive or cash-flow break-even operations. Its broker guidance describes a broader US$2M–30M annual revenue range and profitability.

CreatorFlow does not currently meet those financial criteria. Code changes cannot substitute for real revenue, retention or profitability. The near-term goal is to make the product technically credible and obtain genuine paying customers, while maintaining a transparent early relationship with the acquirer.

## Technical work currently in repository
- Browser application split into small JavaScript modules.
- Optional AI generation uses a separate Cloudflare Worker; the browser does not contain a provider secret.
- Optional Supabase authentication and cloud pack storage.
- Owner-scoped RLS policies for saved content packs and Buyer Hunter records.
- Node automated tests and JavaScript syntax checks in GitHub Actions.
- GitHub Pages deployment workflow.
- Buyer Hunter CRM is a separate workspace; it is not part of CreatorFlow Studio unless included in a signed transaction.

## Work required before serious technical diligence

### P0 — prove product and ownership
- Confirm every source file, domain, repository, Cloudflare Worker, Supabase project and brand asset is owned or transferable by the seller.
- Create a complete third-party dependency and licence inventory, including fonts, icons, code, AI model terms and hosted service terms.
- Decide whether the public GitHub repository should remain public. Do not promise source-code confidentiality while it is public.
- Complete browser-based end-to-end testing on Android and desktop.
- Run two-account data isolation tests and test anonymous access.
- Test AI rate limits, failures, timeouts, payload validation and cost controls.
- Document how the buyer can redeploy all services under its own accounts.

### P1 — product reliability
- Add repeatable end-to-end browser tests.
- Add uptime and error monitoring with a documented incident process.
- Configure database backups and perform a restore drill.
- Add tested data export and deletion procedures.
- Add privacy notice, terms, support contact and data retention policy.
- Add dependency update and vulnerability review workflow.

### P2 — commercial readiness
- Interview target users and record validated problems.
- Convert pilots into paid subscriptions or paid service packages.
- Implement payment provider only after checking country eligibility, fees, payout route and owner approval.
- Track customer-level recurring revenue, refunds, churn, retention and support workload from source records.
- Build monthly profit-and-loss and cash-flow records.
- Demonstrate retention and low customer concentration over time.

## Evidence required for acquisition data room
- 24–36 months of P&L and bank/payment statements where available.
- MRR/ARR bridge, customer list, cohort retention and churn reports once revenue exists.
- Product analytics with appropriate consent and privacy disclosures.
- Support tickets, uptime history and incident log.
- Source repository, commit history, release process and tests.
- Architecture, data-flow, security and disaster recovery documents.
- IP assignment and contributor agreements.
- Third-party software and AI service licence inventory.
- Domain, hosting, database and cloud account transfer plan.
- Customer contracts, terms, privacy policy and data processing records.

## Proposed next 90-day objectives
These are proposed targets, not existing results:
1. Complete user acceptance and security checks.
2. Interview at least 15 relevant creators, agencies or small businesses.
3. Secure 3–5 paid pilot customers if the product solves their needs.
4. Measure repeat usage and willingness to renew.
5. Establish a real payment and accounting trail.
6. Review product direction based on customer evidence rather than adding features without validation.

## Deal integrity
Never invent customers, revenue, growth, profit, retention, usage or technical certification. Start acquisition discussions with a short factual overview. Share confidential information only after a mutual NDA and controlled diligence process.
