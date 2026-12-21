# SOCIAL HQ — BECARIO MEDIA

MVP 0.3: public editorial interface plus a shared n8n Data Table API. This is not yet a Metricool replacement.

## CEO decisions

- Incremental budget: EUR 0.
- Keep Metricool and existing social channels untouched until acceptance tests and a controlled publication test pass, followed by explicit CEO authorization.
- Never publish or auto-approve content without explicit CEO approval.
- Use only existing GitHub, n8n and Google Drive resources; no new paid tools or plan changes.

## Current implementation (verified 2026-12-21)

- Responsive dashboard, editorial calendar, content library view, queue and local approval workflow.
- Frontend primary workspace state still uses browser-local `localStorage`; it is not yet connected to shared CRUD.
- Shared n8n Data Table: `social_hq_posts`.
- n8n workflow `SOCIAL HQ Editorial API` (`DXHHUtEMbI2mPFwo`) is published and active. n8n reports all six webhook triggers activated.
- Live routes: POST create draft, GET list, GET by ID, PUT update, DELETE soft archive and GET Drive assets.
- All routes reference the existing Header Auth credential. Its secret has not been read or changed. External HTTP authentication has not been independently smoke-tested; internal/simulated webhook executions do not prove the HTTP auth gate.
- The latest table query returned 33 non-archived records.
- Google Drive assets search executed successfully but returned zero files from the configured assets folder. End-to-end media handling is not yet verified.
- Analytics show unavailable markers, never fabricated numbers.
- No live publishing, OAuth social connection or external social publishing call is enabled.

## API and data model

See [SOCIAL HQ Editorial API contract and test record](API.md).

POST currently accepts drafts only. PUT updates editable content fields. DELETE soft-archives and preserves history. A sequential duplicate POST returns the existing idempotency row unchanged; concurrent race protection is not guaranteed because lookup and insert are separate operations.

The table includes lifecycle, schedule, approval, platform result, error, retry and media metadata fields. Presence of columns does not mean all lifecycle transitions or operational flows are implemented.

## Security and release gates

- Do not embed API keys, OAuth tokens or secrets in GitHub Pages or repository files.
- The frontend's optional read-only API panel accepts a session-only key; this is not a production-safe replacement for a server-side trust boundary.
- A real external unauthenticated 401/403 and authenticated success test remains outstanding. The current execution connector's simulated webhook calls are not valid evidence for this.
- CORS is not authentication. Test browser preflight independently.
- OAuth callback and token exchange must remain server-side.
- Use least-privilege scopes and explicit account consent.
- Publishing remains disabled until per-platform authorization, quotas, media formats and controlled test posts are verified.
- TikTok Direct Post requires Content Posting API eligibility, `video.publish` authorization, creator info and explicit consent; unaudited clients are restricted to private visibility.
- YouTube upload requires OAuth and available dedicated `videos.insert` quota.

## Remaining acceptance work

1. Prove external HTTP authentication using the existing credential without disclosing or changing its secret.
2. Connect the frontend to shared n8n persistence; remove primary editorial reliance on `localStorage` only after the API trust boundary is verified.
3. Harden idempotency against concurrent requests with an atomic uniqueness/insert mechanism.
4. Complete auditable approval, scheduling, failure and retry transitions.
5. Verify Google Drive with real test assets and safe media delivery.
6. Build and validate separate Instagram, TikTok and YouTube adapters against official APIs and existing permissions.
7. Add official metrics and operational logs.
8. Run a controlled multichannel publication test; only then request explicit CEO authorization before changing over from Metricool.

Metricool remains intact and is still the publishing bridge.
