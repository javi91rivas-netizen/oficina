# SOCIAL HQ — Secure frontend/API boundary

Status: proposed architecture decision, reconciled with n8n runtime on 2026-12-21.

## Decision

Keep the public GitHub Pages frontend disconnected from the authenticated n8n Editorial API until a private server-side boundary is available and tested.

The frontend is public. Any API key, bearer token, basic-auth password, OAuth client secret, or reusable signing secret embedded in HTML, JavaScript, build output, query strings, or browser storage must be treated as disclosed. CORS is not authentication and does not make a public secret safe.

The n8n Editorial API is currently published and active; all six webhook triggers report activated. Its existing Header Auth credential is referenced by the routes and has not been read, changed, or copied. n8n describes the required header as X-Api-Key, but an external HTTP authentication test has not been completed. Do not treat simulated n8n webhook executions as proof of the external authentication gate.

## Existing infrastructure review

The existing `Becario HQ — Live Status API` workflow is active and exposes an unauthenticated GET endpoint restricted by CORS to the GitHub Pages origin. Its workflow reads n8n workflow/execution metadata and an office Data Table, then runs a sanitizing Code node before returning a read-only snapshot.

This is a useful precedent for narrowly scoped public read-only status data, but it is **not** a secure write proxy for SOCIAL HQ:
- It has no user authentication.
- It is designed to return a sanitized office snapshot, not accept editorial mutations.
- Reusing it as an unrestricted proxy or adding POST/PUT/DELETE to it would materially expand its attack surface.
- CORS does not prevent non-browser clients from calling a public endpoint.

No already-verified private server-side runtime with safe secret storage and a user-authentication mechanism has been identified in the currently inspected GitHub/n8n resources. Therefore shared CRUD remains blocked pending proof of such a runtime. This is an explicit security gate, not a claim that a proxy has been deployed.

## Existing Google Drive credential

An existing n8n credential named `Google Drive account` is present in the personal project. This is useful for server-side n8n workflows that access Drive, but its presence does not provide a private web runtime, user authentication, or a safe browser-to-n8n session. Do not expose or reuse its OAuth tokens in GitHub Pages. Any Drive integration should execute inside a trusted server-side workflow and return only the minimum metadata the UI needs. The current credential's connection health and folder permissions have not been tested as part of this review.

## Why not connect the browser directly?

A browser request from GitHub Pages cannot safely hold the n8n API key. Obfuscation, minification, environment variables compiled into a static bundle, and CORS allowlists do not solve this problem. A public client can inspect its own requests and assets.

## Zero-incremental-cost implementation path

1. Preserve the current local-only UI and export/import capability as the safe fallback.
2. Identify a server-side runtime already included in the user's existing, zero-incremental-cost resources. It must keep the n8n key server-side and expose only narrowly scoped operations.
3. If no such runtime is available, do not pretend a secure proxy exists. Keep shared persistence blocked rather than introducing an unapproved external service or paid plan.
4. Before connecting the UI, require an authenticated integration test for list/create/update/archive, explicit 401/403 handling, CORS restricted to the GitHub Pages origin, input validation, rate limiting where supported, and audit logging without secrets.
5. Only then connect calendar, library, queue and approval views to shared persistence.

## Required server-side controls

- Store the n8n key only in server-side secret storage.
- Never return the key to the browser or include it in logs.
- Allowlist the exact API methods and paths; do not build an open proxy.
- Validate request bodies and enforce maximum lengths and HTTPS asset URLs.
- Keep approval transitions explicit and auditable.
- Deny publication and social-platform adapter operations by default.
- Apply request size limits, rate limits and safe error responses.
- Restrict CORS to `https://javi91rivas-netizen.github.io`; remember that CORS is supplementary, not access control.
- Use TLS for all traffic.

## Release gates

- [ ] Server-side runtime is already available and has zero incremental cost, or the CEO separately approves an alternative.
- [ ] Secret storage and runtime access are verified without revealing the secret.
- [ ] User authentication is verified; no shared static secret is shipped to the browser.
- [ ] Authenticated positive and negative tests pass.
- [ ] CORS preflight and origin tests pass.
- [ ] CRUD tests pass against the real webhook.
- [ ] Frontend bundle and browser storage contain no API key or reusable credential.
- [ ] Audit trail records actor, operation, timestamp and outcome without secret material.
- [ ] CEO explicitly approves connecting the public frontend to the API.
- [ ] CEO explicitly approves any future social publishing integration.

## Current state

- n8n workflow: `SOCIAL HQ Editorial API` (`DXHHUtEMbI2mPFwo`), published and active; six webhook triggers report activated.
- Existing Header Auth credential is assigned to the webhook routes; its secret and internal configuration have not been read or changed.
- n8n trigger metadata advertises the header name `X-Api-Key`; external positive/negative HTTP tests remain outstanding.
- API routes include POST create-draft, GET list, GET by ID, PUT update, DELETE soft-archive, and GET Drive assets.
- Public frontend still uses browser-local `localStorage`; it is not connected to shared CRUD.
- The separate public Live Status API is read-only and is not being repurposed as a CRUD proxy.
- An existing Google Drive OAuth credential is available to n8n; the assets route returned no files in its last recorded execution.
- Metricool and existing social channels remain untouched.

## Explicit non-goals

This decision does not change credentials, add a new paid service, connect social OAuth, publish content, or replace Metricool.
