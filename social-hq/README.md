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
- n8n workflow `SOCIAL HQ Editorial API` contains POST create/upsert, GET list, GET by ID, PUT full update, DELETE soft-archive and GET Drive asset-list routes.
- **Runtime correction (2026-12-20):** the workflow is published and active; n8n reports all six webhook triggers activated. The earlier documentation claim that it was inactive was incorrect.
- All webhook routes use the existing Header Auth credential. Its secret has not been read or changed. A successful authenticated external request is still unverified.
- Analytics show unavailable markers, never fabricated numbers.
- No live publishing, OAuth connection or external social API publishing call is enabled.

## API and data model
See [SOCIAL HQ Editorial API contract and test record](API.md).

The n8n table stores post ID, title, platform, caption, lifecycle status, scheduling time, asset URL, last error, attempt count, idempotency key, approval metadata, platform post ID, publication time, timestamps and an archive flag.

Current POST accepts drafts only. PUT updates the complete editable content record. DELETE is a soft archive and preserves the row. Duplicate POST requests with the same `idempotency_key` reuse the same row, but protection against resetting a non-draft lifecycle state still needs verification.

## Security / release gates
- The API workflow is currently active. Do not assume that an assigned Header Auth credential proves a successful production request.
- The earlier HTTP 403 is not sufficient to identify the cause. Check IP allowlist, request method/preflight, response headers and authentication without changing the existing credential.
- Do not commit access tokens, client secrets, refresh tokens, passwords or private media.
- GitHub Pages is public; do not treat CORS as authentication or put credentials in the frontend.
- OAuth callback and token exchange must be server-side.
- Apply least-privilege scopes and explicit account consent.
- Publishing remains disabled until per-platform authorization, quotas, formats and test posts are verified.
- TikTok Direct Post remains subject to app eligibility, audit and platform policy; use assisted/manual handoff if required.
- Credentials are never part of ContentItem and are never exposed to the public frontend.

## Remaining acceptance work
1. Verify an authenticated production-style webhook request with the existing credential; diagnose the 403 without replacing credentials.
2. Connect the frontend to shared n8n persistence and remove the editorial use of localStorage.
3. Harden idempotency and add explicit not-found/error responses plus lifecycle approval/scheduling operations.
4. Integrate the existing Google Drive account/folder without exposing private media publicly.
5. Build separate Instagram, TikTok and YouTube adapters and verify official API permissions.
6. Add official metrics, queue retry rules and operational logs.
7. Run a controlled multichannel publication test, then request explicit CEO authorization before changing over from Metricool.
