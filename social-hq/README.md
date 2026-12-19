# SOCIAL HQ — BECARIO MEDIA

MVP 0.1: panel editorial local-first integrado como ruta estática en la oficina HQ.

## CEO decisions
- Publication policy: CEO approval required before a post can enter the local scheduled queue.
- Storage target: Google Drive (not connected yet).
- Automation: high, bounded by free-tier quotas and official platform rules.
- Incremental budget: EUR 0.
- Analytics: all metrics legitimately available through official APIs.

## Current implementation
- Responsive dashboard, editorial calendar, content metadata library, queue and approval workflow.
- Browser-local persistence (localStorage) and JSON backup export.
- Local form validation: required title, supported channel, per-channel copy length and HTTPS asset links.
- Edit existing records; track `failed` and manually return them to `scheduled` for a controlled retry (no external retry is executed).
- Explicit pending integration states for Drive, Instagram, TikTok and YouTube.
- No publishing, OAuth, external API calls, upload, or external messages.
- Analytics show unavailable markers, never fabricated numbers.
- Manual "published / verified" action only records the CEO's confirmation after an external post; it does not publish.
- Unit tests: `node --test social-hq/tests.mjs` (Node 22); GitHub Actions workflow `.github/workflows/social-hq-checks.yml` runs on changes.

## Planned architecture
1. Static UI on GitHub Pages (public, no secrets).
2. Existing n8n Cloud instance as orchestration layer only if existing plan/quotas allow; never place credentials in the public frontend.
3. Private OAuth/token handling via an approved secure backend/secret store. Evaluate existing n8n credential storage first.
4. Google Drive dedicated folder as source of truth for media; store metadata and file IDs, not video binaries, in the app database.
5. Official platform APIs:
   - Instagram Graph API for eligible professional accounts and permitted publishing/insights.
   - YouTube Data API for upload/scheduling and available analytics.
   - TikTok Content Posting API only after eligibility, app review/audit and account permissions are confirmed. If Direct Post is not available, retain assisted/manual handoff.
6. Persistent store: reuse an existing approved data store if possible. Do not add a paid database. LocalStorage is MVP-only and browser-specific.

## Data model (logical)
ContentItem: id, title, platform, copy, assetUrl, driveFileId, scheduledAt, status, approvalBy, approvedAt, publishedAt, externalPostId, createdAt, updatedAt.
Statuses: draft -> approval -> approved -> scheduled -> published (verified); rejection returns to draft/rejected.
Credentials are never part of ContentItem and never exposed to the public frontend.

## Security / release gates
- Do not commit access tokens, client secrets, refresh tokens, passwords or private media.
- OAuth callback and token exchange must be server-side.
- Apply least-privilege scopes and explicit account consent.
- Publishing remains disabled until per-platform authorization, quotas, formats, and test posts are verified.
- Never auto-approve or publish content. The CEO approval requirement is enforced in the workflow.
- Check actual free-tier quotas before adding any cloud service.
- GitHub Pages is public; do not treat CORS as authentication.

## Next implementation stages
A. Add secure navigation from the HQ landing page.
B. Confirm the dedicated Drive folder and authorize the connector.
C. Inspect existing n8n workflows/quotas; design private webhook contracts.
D. Register and authorize Meta, TikTok and Google apps; test read-only account status first.
E. Add real metrics and publishing only after approval gates are tested.
