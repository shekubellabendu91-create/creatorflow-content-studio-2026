# CreatorFlow Studio — Partner Integration Brief

**Owner:** Sheku Bendu  
**Product:** CreatorFlow Studio  
**Status:** Proposal only; no third-party integration is currently claimed as implemented.  
**Commercial status:** Pre-revenue. Full acquisition asking price: US$10,000, subject to due diligence and a signed agreement.

## 1. Product summary

CreatorFlow Studio is a browser-based short-form content preparation tool. Its current public product page describes a workflow that produces a hook, short script, caption, call to action and hashtags for TikTok, Instagram Reels, YouTube Shorts and Facebook Reels.

- Product page: https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/
- Interactive demo: https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/demo/
- Source repository: https://github.com/shekubellabendu91-create/creatorflow-content-studio-2026

The current product page discloses that the project is pre-revenue, has no payment processing or subscriptions, and that the optional AI Worker and cloud services require separate deployment/configuration. These disclosures must remain accurate in partner discussions.

## 2. Proposed integration use case

**Prepare in CreatorFlow; review and publish in the partner platform.**

1. A user selects a social platform and enters a topic or brief in CreatorFlow.
2. CreatorFlow prepares a content pack: hook, script, caption, CTA and hashtags.
3. The user reviews and edits the generated material.
4. The user exports the approved content pack or, if a supported partner API is configured, sends it to the partner workspace as an unpublished draft.
5. The partner's existing approval and publishing controls remain authoritative.

CreatorFlow must not publish content automatically or bypass partner approval settings.

## 3. Planable: technical fit and constraints

Planable's current public API documentation describes endpoints for workspaces, connected pages, posts, media and labels. It supports creating and updating unpublished posts; API-created posts enter Planable's normal draft and approval workflow.

Important constraints documented by Planable:

- Public API access is limited to Pro and Enterprise plans.
- API token creation requires a company Owner or Administrator.
- Tokens support read/write scopes and can be restricted to selected workspaces.
- Tokens must be treated as secrets and must never be placed in browser JavaScript, public GitHub files or client-visible configuration.
- Published posts are immutable through the API.
- Webhooks are not available in API v1; status monitoring would require polling if needed.

References:
- https://planable.io/guides/planable-public-api/
- https://help.planable.io/hc/en-us/articles/27638359236508-How-to-connect-and-use-the-Planable-Public-API

**Commercial implication:** do not describe Planable API integration as a zero-cost feature for every user. A Planable Pro or Enterprise workspace and an authorized administrator are required for Public API use.

## 4. Recommended delivery sequence

### Phase A — no partner credentials required

- Add a documented export format for the content pack (JSON and/or CSV).
- Include platform, hook, script, caption, CTA, hashtags and generation timestamp.
- Preserve copy-to-clipboard and manual transfer as a fallback.
- Add clear user confirmation before exporting or sharing content.
- Test export/import with sample content only.

### Phase B — partner API proof of concept

Only proceed after a partner account and authorized API credentials are supplied by the partner or user.

- Implement the integration server-side (for example, through a separately deployed Cloudflare Worker).
- Store tokens only in server-side secrets; never commit tokens.
- Use least-privilege scopes and restrict access to the required workspace.
- Create drafts only; do not publish or schedule automatically.
- Return the partner draft identifier and a link where the API supports it.
- Handle expired/revoked tokens, rate limits, network errors and permission failures.
- Provide disconnect/revoke instructions.

### Phase C — production readiness

- Add integration tests against a partner-approved test workspace.
- Add audit logging that excludes credentials and sensitive content.
- Document data retention, deletion and disconnect behaviour.
- Verify that users can review and approve all content in the partner platform.
- Obtain partner approval before using partner logos, marks or implying endorsement.

## 5. Acceptance criteria

A proof of concept is complete only when all of the following are demonstrated:

- A user can generate and edit a content pack in CreatorFlow.
- Export produces valid, documented JSON or CSV.
- If API access is approved, a user can send a content pack to a test workspace as a draft.
- No API token is present in browser code, source control or public logs.
- Partner approval settings remain in force; no post is published as a side effect of draft creation.
- Token revocation and permission errors are handled safely.
- The feature is tested with more than one platform-specific content format.

## 6. Partner discussion options

CreatorFlow is open to:
- A technical integration or co-development discussion.
- A licensing discussion, subject to negotiated scope and terms.
- A full acquisition discussion at the seller's US$10,000 asking price, subject to due diligence and a signed IP-transfer agreement.

These are proposals, not claims that any named platform has expressed interest. No partnership, endorsement, buyer interest, API approval or integration is confirmed.

## 7. Suggested initial partner message

**Subject:** Potential content workflow integration — CreatorFlow Studio

Hello Partnerships Team,

I'm Sheku Bendu, creator of CreatorFlow Studio, a browser-based short-form content preparation toolkit.

It helps users prepare hooks, scripts, captions, calls to action and hashtags for major social platforms. I would welcome a conversation about whether a reviewed-content export or draft-creation workflow could complement your platform.

The project is pre-revenue, and I am careful not to claim an integration before it has been built and tested. I can share the live demo and a technical brief for an initial assessment.

Demo: https://shekubellabendu91-create.github.io/creatorflow-content-studio-2026/demo/

Regards,  
Sheku Bendu

---

**Disclosure:** This document describes a proposed integration roadmap. It does not represent a completed integration, a partnership agreement, a valuation or a commitment by any third party.
