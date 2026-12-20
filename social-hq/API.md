# SOCIAL HQ Editorial API

Updated: 2026-12-20

## Runtime state

- n8n workflow: `SOCIAL HQ Editorial API`
- Workflow ID: `DXHHUtEMbI2mPFwo`
- Data Table: `social_hq_posts` (`WYxZmRwjySewuFeD`)
- Workflow remains **inactive**. Do not publish or activate until the existing Header Auth credential is verified.
- No credential values, tokens or secrets are stored in this repository.

## Implemented routes

| Method | Route | Behaviour |
|---|---|---|
| POST | `/social-hq/posts` | Validates and idempotently upserts a draft using `idempotency_key`. |
| GET | `/social-hq/posts` | Lists non-archived rows, including legacy rows whose `archived` value is empty. |
| GET | `/social-hq/posts/:post_id` | Reads one row by `post_id`; explicit 404 if missing. |
| PUT | `/social-hq/posts/:post_id` | Full update of title, platform, caption and asset URL; explicit 404 if missing. Requires all editable fields. |
| DELETE | `/social-hq/posts/:post_id` | Soft archive: sets `archived=true`; explicit 404 if missing. Does not delete the record. |

The GET list and POST routes use the shared base path. n8n generated a distinct webhook ID prefix for the single-record GET/PUT/DELETE route; use the production URLs shown in the n8n editor after activation.

## Validation and data safety

- Supported platform values: `Instagram`, `TikTok`, `YouTube`, `Multicanal`.
- Title is required and limited to 120 characters.
- Caption limit currently applied: 2,200 characters except YouTube (5,000). Recheck against current official platform rules before any production publishing.
- Non-empty asset URLs must use HTTPS.
- POST accepts only `draft`; approval and scheduling are not exposed through this API.
- Duplicate POST retries with the same `idempotency_key` upsert the same row.
- DELETE is reversible at the data level by setting `archived=false`; no hard deletion is performed.
- The list route excludes archived rows and retains older rows with an empty archive flag.

## Explicit single-record response handling

GET, PUT and DELETE-by-ID use explicit response nodes and normalize the HTTP response:
- Existing record: HTTP 200 with the JSON record (DELETE returns `post_id`, `archived=true` and `updated_at`).
- Unknown `post_id`: HTTP 404 with `{"error":"post_not_found","message":"No editorial post exists with the requested post_id."}`.
- The response nodes use the status code produced by their preceding response-builder nodes.

Manual executions 888 (GET unknown ID → 404) and 889 (GET existing archived smoke-test row → 200) passed. Executions 890/892 (PUT/DELETE existing row → 200) and 891/893 (PUT/DELETE unknown ID → 404) also passed. These are manual draft executions, not authenticated production webhook tests.

## Manual smoke tests

Executed against the n8n draft on 2026-12-20 (not through the production webhook):

| Execution | Route | Result |
|---|---|---|
| 878 | POST create | success; created test row ID 1 |
| 879 | GET list | success; returned the test row |
| 880 | GET by ID | success; returned the test row |
| 881 | PUT update | success; updated title/caption |
| 882 | DELETE archive | success; set `archived=true` |
| 883 | GET list after archive | success; archived test row excluded |
| 884 | POST same idempotency key | success; reused row ID 1 rather than creating a duplicate |
| 885 | DELETE archive again | success; test row left archived |
| 888 | GET unknown ID | success; response builder produced HTTP 404 |
| 889 | GET existing ID | success; response builder produced HTTP 200 |
| 890 | PUT existing ID | success; response builder produced HTTP 200 |
| 891 | PUT unknown ID | success; response builder produced HTTP 404 |
| 892 | DELETE existing ID | success; response builder produced HTTP 200 |
| 893 | DELETE unknown ID | success; response builder produced HTTP 404 |

The smoke-test row uses post ID `__social_hq_smoke_20261220` and remains archived so it is excluded from the live editorial list.

## Release blocker

The n8n trigger metadata currently reports the required Header Auth header name as `=X-Api-Key`. This must be verified and corrected in the existing credential configuration before publication. The credential secret was not read or changed. Manual workflow executions do **not** prove that the production webhook accepts the intended authentication header.

Do not activate this workflow, connect the public UI to it, or publish social content until the credential header is confirmed and an authenticated test request is successful.

## Next implementation

1. Verify the existing Header Auth header name in n8n without exposing or replacing its secret.
2. Test the authenticated production webhook and CORS behaviour while keeping activation and external publishing gated.
3. Connect the public UI to this shared API only after the security checks pass.
4. Add approval/scheduling operations with an auditable CEO approval gate.
