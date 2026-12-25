# SOCIAL HQ Editorial API

Updated: 2026-12-21 (runtime rechecked)

## Runtime state

- Workflow: `SOCIAL HQ Editorial API` (`DXHHUtEMbI2mPFwo`)
- Data Table: `social_hq_posts` (`WYxZmRwjySewuFeD`)
- Runtime is published and active. n8n reports **8 activated webhook triggers** with no activation errors.
- Routes use the existing `Header Auth account` credential. Its secret has not been read, changed, or copied. Trigger metadata indicates the header name `X-Api-Key`.
- External HTTP authentication has **not** been independently tested. Simulated n8n webhook executions do not prove external 401/200 behaviour.

## Live routes

| Method | Route | Behaviour |
|---|---|---|
| POST | `/social-hq/posts` | Creates a draft after validation; performs an idempotency lookup first. |
| GET | `/social-hq/posts` | Lists non-archived posts. |
| GET | `/social-hq/posts/:post_id` | Reads one post by ID. |
| PUT | `/social-hq/posts/:post_id` | Updates editable post fields. |
| DELETE | `/social-hq/posts/:post_id` | Soft-archives a post. |
| GET | `/social-hq/drive/assets` | Lists files in the configured SOCIAL HQ Drive assets folder. |
| GET | `/social-hq/briefs` | Lists editorial briefs from the separate `x_content_briefs` table. |
| POST | `/social-hq/briefs/:id/review` | Updates the brief's editorial and verification status. |

## Important implementation limits

- **Post create and update currently accept YouTube only.** The validators reject Instagram, TikTok and Multicanal. The list route can still return rows for all three platforms because the shared table contains them.
- POST accepts `draft` only. It cannot approve, schedule, or publish.
- PUT updates title, platform, caption and media metadata; it does not implement approval transitions.
- The separate brief-review route is not a post-approval route and must not be treated as one.
- The YouTube Publisher is a separate inactive draft workflow. It requires `status=qc_passed`, `auto_publish=true`, non-empty `approved_by` and `approved_at`, a video asset, and no existing platform post ID/publication timestamp. Its configured upload privacy is `unlisted`.
- Duplicate POST with an existing `idempotency_key` returns the existing record unchanged. Lookup and insert are separate operations, so concurrent duplicate requests may race.
- DELETE is a soft archive; no hard deletion occurs.
- The frontend still uses browser-local `localStorage` as its primary workspace store. It is not connected to shared CRUD.

## Data and asset observations (2026-12-21)

The latest filtered Data Table read returned **38 non-archived rows**:
- YouTube: 14
- Instagram: 12
- TikTok: 12
- All 38 are `draft`.
- Zero have both `approved_by` and `approved_at`.
- 18 rows are Metricool imports with existing media URLs and `auto_publish=true`; they remain drafts in the migration queue and must not be modified or picked up by the new publisher.
- The newest SOCIAL HQ-generated YouTube drafts have no video asset attached. The daily generator has produced multiple similar YouTube drafts; editorial deduplication is still needed.

The configured Drive assets search returned zero files in its last recorded execution. End-to-end media delivery has not been proven.

## Authentication and security release blockers

1. Verify the external production webhook rejects a request without credentials (401/403).
2. Verify an authenticated request succeeds, using the existing credential without exposing its secret.
3. Test browser CORS preflight separately; CORS is not authentication.
4. Add atomic uniqueness for `idempotency_key` before claiming concurrency-safe retries.
5. Provide a private server-side boundary before connecting the public GitHub Pages frontend to shared CRUD. Never embed the n8n key in the browser.
6. Add auditable post approval, scheduling, failure, and retry transitions before enabling publishers.
7. Test real Drive assets and safe media delivery.

The available n8n execution connector can inspect workflow runs but does not provide a secure external HTTP client for the authenticated/unauthenticated production test. An external HTTP authentication test is still required. Do not treat simulated webhook executions as that evidence.

## Platform integration constraints

- Instagram publishing needs the relevant Meta app product, account eligibility, permissions, media hosting and limits.
- TikTok Direct Post needs Content Posting API eligibility, user authorization with `video.publish`, creator-info retrieval and explicit consent; unaudited clients have restricted visibility.
- YouTube upload uses OAuth and `videos.insert`; verify the actual project's upload quota before testing.

No new live social publishing is enabled. Metricool and existing channel schedules remain untouched until controlled tests pass and the CEO explicitly authorizes a changeover.
