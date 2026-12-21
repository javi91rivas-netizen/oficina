# SOCIAL HQ — BECARIO MEDIA

MVP 0.3: editorial interface plus an n8n Data Table API. This is not yet a Metricool replacement.

## CEO decisions

- Incremental budget: EUR 0.
- Keep Metricool and existing social channels untouched until acceptance tests and a controlled publication test pass, followed by explicit CEO authorization.
- Never publish or auto-approve content without explicit CEO approval.
- Use only existing GitHub, n8n and Google Drive resources; no new paid tools or plan changes.

## Current implementation (runtime rechecked 2026-12-21)

- Responsive dashboard, editorial calendar, content library view, queue and local approval workflow.
- Frontend primary workspace state still uses browser-local `localStorage`; it is not connected to shared CRUD.
- Shared n8n Data Table: `social_hq_posts`.
- n8n workflow `SOCIAL HQ Editorial API` (`DXHHUtEMbI2mPFwo`) is published and active; all 8 webhook triggers report activated.
- The API has 8 routes covering post CRUD, Drive asset listing, and editorial brief listing/review.
- **Post creation and update currently validate YouTube only.** Instagram and TikTok rows exist in the table, but the post API is not yet a multi-platform API.
- External HTTP authentication has not been independently tested. The existing Header Auth secret has not been read or changed; simulated webhook executions do not prove the external auth gate.
- The latest filtered table read returned 38 non-archived rows: 14 YouTube, 12 Instagram, 12 TikTok. All 38 are drafts and none has both approval fields set.
- 18 imported Metricool rows still carry existing media URLs and `auto_publish=true`; they remain drafts and must stay untouched.
- The configured Drive assets search returned no files in its last recorded execution.
- No new live social publishing is enabled.

## API and data model

See [SOCIAL HQ Editorial API contract and test record](API.md).

The API creates drafts only; it does not implement post approval, scheduling, or publishing. The separate brief-review endpoint does not approve social posts. Sequential idempotency lookup works, but concurrent duplicate requests may race.

## Security and release gates

- Never embed API keys, OAuth tokens or secrets in GitHub Pages or browser storage.
- A real external unauthenticated 401/403 and authenticated success test remains outstanding.
- CORS is not authentication; test browser preflight independently.
- Keep OAuth token exchange server-side and use least-privilege scopes.
- Keep publishing disabled until per-platform authorization, quotas, media formats and controlled tests are verified.
- YouTube's separate controlled publisher is inactive, requires a fully approved QC-passed row and video asset, and is configured for an unlisted test upload.

## Remaining acceptance work

1. Prove external HTTP authentication using the existing credential without disclosing or changing its secret.
2. Provide a private server-side boundary before connecting the public frontend to shared persistence.
3. Extend post API validation to Instagram and TikTok and add safe, auditable post approval/scheduling transitions.
4. Harden idempotency against concurrent requests.
5. Verify Drive with real test assets and safe media delivery.
6. Finish YouTube video generation and a controlled unlisted upload test.
7. Build and validate separate Instagram and TikTok publishing adapters against official APIs and existing permissions.
8. Add operational error handling, retries, audit logs and official metrics.
9. Run controlled multichannel acceptance tests; only then request CEO authorization before changing over from Metricool.

Metricool remains intact and is still the publishing bridge.
