# CreatorFlow Studio — Acquisition Brief

**CreatorFlow Studio** is a lightweight browser-based toolkit for preparing short-form social content.

## What it does
A user enters a topic and selects a platform and tone. The tool creates a content pack containing a hook, short script, caption, call to action and hashtags.

Supported formats: TikTok, Instagram Reels, YouTube Shorts and Facebook Reels.

## Customer service offer

Bella Digital Hub also offers a separate done-for-you short-form content pack service from **US$5**. A pack can include a hook, short script, caption, call to action and hashtags for a selected platform. This is a manual service request, not an in-product subscription or automated checkout; scope, payment method and delivery are confirmed directly before work begins. Service revenue must be tracked separately from CreatorFlow software revenue.

## Full acquisition
- **Complete acquisition asking price: US$10,000.** This is the seller's asking price, not an independent valuation or a guarantee of sale.
- A complete transfer of the agreed intellectual-property rights and source-code ownership is subject to due diligence, a signed purchase agreement, agreed delivery terms and cleared payment.
- No separate licence price is advertised in this buyer brief. Any alternative licensing proposal would be discussed separately and documented in writing.

## Current status — important disclosures
- Early-stage and pre-revenue; no paying customers or revenue are claimed.
- The product has two modes: a deterministic JavaScript template generator and an optional AI generator hosted on a separate Cloudflare Worker using Cloudflare Workers AI.
- The AI endpoint sends the brief (topic, platform, tone and optional brand/audience details) to the Worker. Visitors do not need an API key. Continued AI service after acquisition requires deployment under the buyer's own Cloudflare account; the seller's Cloudflare account, billing and usage quota are not transferred.
- The browser-local content library remains available. The current public GitHub Pages deployment includes optional Supabase email authentication and owner-scoped cloud content-pack storage. Real-user signup, email confirmation, cloud save/load/delete and cross-account isolation still require end-to-end verification.
- The cloud database is designed with owner-scoped Row Level Security. The Supabase publishable key is public by design; no secret/service-role key is included in browser code.
- Automated Node tests and browser JavaScript syntax checks pass in GitHub Actions. The latest GitHub Pages deployment for the current main-branch commit also completed successfully. These checks do not replace end-to-end user acceptance or security testing.
- A separate owner revenue dashboard is being added on the `feature/revenue-demo-and-tracking` branch. Its sample data is explicitly synthetic; live manual entries are self-reported. The revenue ledger migration is pending review/application. No payment processing, checkout, subscriptions or provider-verified revenue are currently active.
- CreatorDesk is a separate browser-local prototype and is excluded unless expressly included in a signed agreement.

## Live demo
The currently deployed interactive browser demo is available at:
https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/demo/

The public acquisition page is available at:
https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/

## Potential strategic fit
Social media management platforms, creator-economy software companies, marketing agencies, social publishing tools and software studios seeking a lightweight starting point for customization.

Qualified parties can request a product walkthrough and controlled technical due diligence. The GitHub repository is currently public, so its source files are visible to visitors. If confidential source access is required for a transaction, the seller must first review repository visibility and transaction terms; do not describe the repository as private while it is public.

## Contact
**Sheku Bendu**  
shekubellabendu91@gmail.com

Please include "CreatorFlow Studio acquisition" in the subject line.

## Transaction safeguards
No passwords, private keys, access tokens or unrestricted repository access will be shared by email. Source-code delivery and any transfer of rights occur only under a signed agreement and agreed payment protections.
