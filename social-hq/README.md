# SOCIAL HQ — BECARIO MEDIA

MVP 0.2: editorial UI plus a shared n8n Data Table API. This is not yet a Metricool replacement.

## CEO decisions
- Incremental budget: EUR 0.
- Keep Metricool and existing social channels untouched until acceptance tests and a controlled publication test pass, followed by explicit CEO authorization.
- Never publish or auto-approve content without explicit CEO approval.
- Use only existing GitHub, n8n and Google Drive resources; no new paid tools or plan changes.

## Current implementation
- Responsive dashboard, editorial calendar, content metadata library, queue and local approval workflow.
- Frontend persistence is still browser-local (`localStorage`); it is not yet connected to the shared n8n API.
- Existing n8n Data Table `social_hq_posts` is the shared persistence target.
- n8n workflow `SOCIAL HQ Editorial API` now contains POST create/upsert, GET list, GET by ID, PUT full update and DELETE soft-archive routes.
- API routes have been manually smoke-tested against the inactive n8n workflow. Manual tests do not prove production webhook authentication.
- Analytics show unavailable markers, never fabricated numbers.
- No live publishing, OAuth connection or external social API call is enabled.

## API and data model
See [SOCIAL HQ Editorial API contract and test record](API.md).

The n8n table stores post ID, title, platform, caption, lifecycle status, scheduling time, asset URL, last error, attempt count, idempotency key, approval metadata, platform post ID, publication time, timestamps and an archive flag.

Current POST accepts drafts only. PUT updates the complete editable content record. DELETE is a soft archive and preserves the row. Duplicate POST requests with the same `idempotency_key` update the same row.

## Security / release gates
- The n8n workflow remains inactive pending verification of the existing Header Auth credential. Trigger metadata currently reports the header name as `=X-Api-Key`; do not activate until this is confirmed/corrected without exposing or replacing the secret.
- Do not commit access tokens, client secrets, refresh tokens, passwords or private media.
- GitHub Pages is public; do not treat CORS as authentication or put credentials in the frontend.
- OAuth callback and token exchange must be server-side.
- Apply least-privilege scopes and explicit account consent.
- Publishing remains disabled until per-platform authorization, quotas, formats and test posts are verified.
- TikTok Direct Post remains subject to app eligibility, audit and platform policy; use assisted/manual handoff if required.
- Credentials are never part of ContentItem and are never exposed to the public frontend.

## Remaining acceptance work
1. Verify Header Auth and perform authenticated production-style webhook tests while the workflow remains inactive until safe.
2. Connect the frontend to shared n8n persistence and remove the editorial use of localStorage.
3. Add explicit not-found/error responses and complete lifecycle approval/scheduling operations.
4. Integrate the existing Google Drive account/folder without exposing private media publicly.
5. Build separate Instagram, TikTok and YouTube adapters and verify official API permissions.
6. Add official metrics, queue retry rules and operational logs.
7. Run a controlled multichannel publication test, then request explicit CEO authorization before changing over from Metricool.
