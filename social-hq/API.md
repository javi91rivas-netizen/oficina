# SOCIAL HQ Editorial API

Updated: 2026-12-21 03:26 UTC

## Runtime state (verified against n8n)

- Workflow: `SOCIAL HQ Editorial API`
- Workflow ID: `DXHHUtEMbI2mPFwo`
- Data Table: `social_hq_posts` (`WYxZmRwjySewuFeD`)
- Runtime: **published and active**; n8n reports all six webhook triggers activated and no activation errors.
- All six webhook nodes reference the existing `Header Auth account` credential. Its secret and internal header-name configuration have not been read, changed or copied.
- Workflow version: `7f63bd46-d798-4f38-a33e-fcc4bf14b898`.
- A production-style HTTP authentication test has **not** been completed. n8n execution-tool runs labelled `webhook` are simulated/injected executions: they can carry arbitrary `headers` into the trigger node and do not prove the external HTTP authentication gate. Do not treat them as 401/200 auth evidence.

## Live routes

| Method | Route | Behaviour |
|---|---|---|
| POST | `/social-hq/posts` | Validates and creates a draft; read-only idempotency lookup returns an existing row unchanged. |
| GET | `/social-hq/posts` | Lists non-archived rows, including legacy rows whose `archived` value is empty. |
| GET | `/social-hq/posts/:post_id` | Reads one row by `post_id`; explicit not-found response is implemented. |
| PUT | `/social-hq/posts/:post_id` | Full update of title, platform, caption and asset metadata. |
| DELETE | `/social-hq/posts/:post_id` | Soft archive; preserves the row. |
| GET | `/social-hq/drive/assets` | Lists direct child files in the existing SOCIAL HQ assets folder (read-only). |

All six routes are currently live. Their existence does not mean the public frontend is integrated or that external auth has been independently verified.

## Validation and lifecycle

- Supported platform values: `Instagram`, `TikTok`, `YouTube`, `Multicanal`.
- Title required, maximum 120 characters.
- Caption limits enforced locally: 2,200 characters except YouTube (5,000); confirm current official constraints before any publisher is enabled.
- Asset URLs must use HTTPS when non-empty.
- POST accepts only `draft`; it cannot approve, schedule or publish.
- Duplicate POST with an existing `idempotency_key` returns the existing record unchanged. This protects sequential retries, but the lookup-then-insert sequence is not atomic; concurrent duplicate requests may race.
- DELETE is a soft archive. No hard deletion occurs.
- Approval/scheduling/publishing lifecycle operations are not exposed by this API.

## Current shared data and Drive observations

- Latest Data Table query returned 33 non-archived rows.
- The existing Drive assets search workflow executed successfully but returned zero files from the configured `05_ASSETS` folder. This verifies the query execution, not the presence of assets or end-to-end media delivery.
- The public SOCIAL HQ frontend still uses `localStorage` for its primary workspace state. Its optional API panel is read-only and asks the user for a session-only key. Do not embed the API key in GitHub Pages or commit it.

## Execution evidence (2026-12-21)

- n8n execution 1052: simulated webhook trigger carried `X-Api-Key: invalid-test-key`, then read rows. This is **not** an external authentication test.
- n8n execution 1053: simulated webhook trigger had no headers, then read rows. This is **not** an external authentication test.
- n8n execution 1054: Drive assets route completed; returned no file items.
- These results must not be described as proof that unauthenticated HTTP requests bypass or pass the live Header Auth gate. An actual external HTTP request is still required.

## Release blockers

1. Verify the existing Header Auth credential's header name in n8n metadata/configuration without exposing its secret.
2. Run an actual HTTP request against the production webhook without credentials and verify rejection; then run an authenticated request using the existing credential without disclosing it. The current available execution tools do not provide a secure external HTTP client for this test.
3. Diagnose browser CORS preflight separately from authentication. CORS is not authentication.
4. Add an atomic uniqueness guarantee for `idempotency_key` or a transactional insert primitive before claiming concurrency-safe retries.
5. Replace the frontend's local-only primary store with authenticated shared persistence only after the HTTP/auth boundary is proven.
6. Integrate and test Drive assets with real files, without exposing private media publicly.
7. Add auditable approval/scheduling transitions and failure logs before enabling any publisher.

## Platform integration constraints

- Instagram: Meta's Instagram API with Instagram Login uses `instagram_business_basic` and `instagram_business_content_publishing` for the relevant publishing flow; a Facebook Page is not required for that API variant. Verify the account type, app product, permissions, media hosting and publishing limits before adapter activation. Official changelog: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/.
- TikTok: Direct Post requires the Content Posting API, user authorization with `video.publish`, creator-info retrieval and explicit consent. Un-audited clients are restricted to private visibility.
- YouTube: use OAuth and `videos.insert`; its dedicated upload quota bucket must be available (Google currently documents a default 100 uploads/day and 100/minute per project). Check the actual project quota before testing; never assume a previous quota error has cleared. Google changed the unverified-project privacy restriction on 2 November 2026, so do not apply the older private-only rule to new uploads. References: https://developers.google.com/youtube/data/determine_quota_cost and https://developers.google.com/youtube/data/revision_history.

No live social publishing is enabled. Metricool and existing channels remain untouched until controlled multichannel acceptance tests pass and the CEO explicitly authorizes a changeover.
