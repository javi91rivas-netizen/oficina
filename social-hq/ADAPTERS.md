# SOCIAL HQ — Platform adapter readiness

Checked against official platform documentation on 2026-12-20. This defines separate adapter boundaries only; it does not connect accounts or publish.

## Shared contract

Each adapter implements `validate(content)`, `prepare(content)`, `submit(content, approval)`, `status(providerOperationId)`, and `metrics(providerPostId)`. All provider calls run server-side. Tokens remain in existing n8n credentials, never in GitHub Pages or browser storage. Each submission carries a correlation/idempotency key. Before retrying, query provider status to avoid duplicate publication. No generic cross-platform publish call.

## Instagram

- Official surface: Instagram Platform / Instagram API with Instagram Login; the Instagram Login flow uses `graph.instagram.com`.
- Publishing is for eligible professional accounts and requires the app product and publishing permission, including `instagram_business_content_publishing` for Instagram Login.
- Implement the documented media-container then publish flow. Media must be accessible to Meta at publish time; poll container status.
- Validate image, carousel, Reel/video and insights capabilities separately; do not assume every format is supported for every account.
- Readiness: design-only. No Meta app, OAuth permission or account token has been verified in existing n8n credentials.

References:
- https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
- https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing
- https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/insights/

## TikTok

- Official surface: TikTok Content Posting API.
- Direct Post requires approved `video.publish`, user authorization, creator-info retrieval and Direct Post configuration. Until the app passes the Content Posting API audit, direct posts are restricted to private visibility.
- Draft upload uses `video.upload`; the creator completes the post in TikTok. Respect the maximum of five pending uploaded drafts per user in a rolling 24-hour period.
- Implement upload initialization, media transfer, and status polling/webhook handling as separate steps. Verify the media URL domain when URL pull is used.
- Readiness: design-only. No TikTok developer app, audit, scope grant or account token has been verified.

References:
- https://developers.tiktok.com/docs/en/content-posting-api-overview
- https://developers.tiktok.com/docs/en/content-posting-api-get-started
- https://developers.tiktok.com/products/content-posting-api/

## YouTube

- Official surface: YouTube Data API v3 `videos.insert`.
- Upload requires OAuth 2.0 write access; API keys are insufficient for uploads. The method uses the dedicated video-upload quota bucket (currently documented as one unit per upload request; project limits still apply).
- Upload requires media transfer, not metadata-only. Preserve the returned video ID and check processing/status before marking published.
- Analytics must use the official YouTube Analytics/Data APIs and only request metrics available to the authorized channel.
- Readiness: design-only. No YouTube OAuth write credential or channel authorization has been verified.

References:
- https://developers.google.com/youtube/v3/docs/videos/insert
- https://developers.google.com/youtube/v3/guides/authentication
- https://developers.google.com/youtube/analytics

## Release gate

No adapter may submit a live post until provider app/account and permissions are verified; tokens are stored only in existing approved n8n credentials; an auditable CEO approval is tied to the exact content version, target account and scheduled time; dry-run and provider test-account runs pass including status polling and duplicate/retry handling; and the CEO expressly authorizes a controlled publishing trial.

Until then, SOCIAL HQ is editorial preparation and approval tooling. Metricool remains unchanged as the bridge.
