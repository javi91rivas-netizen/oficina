# SOCIAL HQ Editorial API

Updated: 2026-12-20

## Runtime state

- n8n workflow: `SOCIAL HQ Editorial API`
- Workflow ID: `DXHHUtEMbI2mPFwo`
- Data Table: `social_hq_posts` (`WYxZmRwjySewuFeD`)
- Live workflow is **published and active**. n8n reports all six webhook triggers as activated.
- Every route uses the existing `Header Auth account` credential. Its secret has not been read, changed or copied.
- No credential values, tokens or secrets are stored in this repository.
- Active trigger metadata and a successful authenticated external request are different facts: production authentication has not yet been independently smoke-tested.

## Implemented routes

| Method | Route | Behaviour |
|---|---|---|
| POST | `/social-hq/posts` | Validates and idempotently upserts a draft using `idempotency_key`. |
| GET | `/social-hq/posts` | Lists non-archived rows, including legacy rows whose `archived` value is empty. |
| GET | `/social-hq/posts/:post_id` | Reads one row by `post_id`. |
| PUT | `/social-hq/posts/:post_id` | Full update of title, platform, caption and asset URL. Requires all editable fields. |
| DELETE | `/social-hq/posts/:post_id` | Soft archive: sets `archived=true`; does not delete the record. |
| GET | `/social-hq/drive/assets` | Lists files in the existing SOCIAL HQ Drive assets folder. |

## Validation and data safety

- Supported platform values: `Instagram`, `TikTok`, `YouTube`, `Multicanal`.
- Title is required and limited to 120 characters.
- Caption limit currently applied: 2,200 characters except YouTube (5,000). Recheck against current official platform rules before any production publishing.
- Non-empty asset URLs must use HTTPS.
- POST accepts only `draft`; approval and scheduling are not exposed through this API.
- Duplicate POST retries with the same `idempotency_key` upsert the same row. This is not yet proven safe against a duplicate request after the row has moved to an approved or scheduled state; test and harden that transition before relying on retries in production.
- DELETE is reversible at the data level by setting `archived=false`; no hard deletion is performed.
- The list route excludes archived rows and retains older rows with an empty archive flag.

## Recorded manual smoke tests

The following executions were previously recorded against the n8n draft on 2026-12-20, not through authenticated production HTTP. These draft executions do **not** prove that the live external HTTP authentication path works:

| Execution | Route | Recorded result |
|---|---|---|
| 878 | POST create | success; created test row ID 1 |
| 879 | GET list | success; returned the test row |
| 880 | GET by ID | success; returned the test row |
| 881 | PUT update | success; updated title/caption |
| 882 | DELETE archive | success; set `archived=true` |
| 883 | GET list after archive | success; archived test row excluded |
| 884 | POST same idempotency key | success; reused row ID 1 rather than creating a duplicate |
| 885 | DELETE archive again | success; test row left archived |

The smoke-test row uses post ID `__social_hq_smoke_20261220` and remains archived so it is excluded from the live editorial list.

## Release blocker

The workflow is live and its six triggers are activated, so the earlier instruction saying it was inactive was inaccurate. The existing Header Auth credential is assigned to every trigger. The prior UI error was HTTP 403, but that response alone does not establish whether the cause was authentication, IP restrictions, preflight/CORS handling or another access control. Do not change or replace the credential based on that status alone.

A successful authenticated external request has not yet been demonstrated. Do not connect the public UI to the API, or publish social content, until the correct request path and header have been tested without exposing the secret.

## Next implementation

1. Perform an authenticated external smoke test using the existing credential without revealing its value.
2. Diagnose the HTTP 403 from response headers and n8n execution evidence; distinguish IP allowlist, auth and browser preflight.
3. Harden POST idempotency so a retry cannot reset a non-draft record.
4. Connect the public UI to shared persistence only after authentication and CORS tests pass.
5. Add approval/scheduling operations with an auditable CEO approval gate.
