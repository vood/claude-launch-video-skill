# YouTube Publishing

Uploads go through [`youtubeuploader`](https://github.com/porjo/youtubeuploader) (Go CLI, talks to
YouTube Data API v3) for the resumable upload, and the raw Data API for privacy flips and metadata
edits. `scripts/youtube.py` wraps the API operations; the upload itself is one CLI command.

## One-time setup (per machine)

```bash
brew install youtubeuploader          # or download the release binary
```

Auth needs a Google OAuth **client secret** JSON for a GCP project with **YouTube Data API v3
enabled**, and a one-time consent that produces a cached refresh token.

- Client secret: `~/path/to/client_secret_*.json` (your GCP project
  is the one that's already set up). The `desktop`/`web` client's redirect must include `http://localhost`.
- **YouTube Data API v3 must be enabled** on the project or the first upload fails with
  `SERVICE_DISABLED` / `accessNotConfigured`. Enable at
  `https://console.cloud.google.com/apis/api/youtube.googleapis.com/overview?project=<PROJECT_NUMBER>`
  or `gcloud services enable youtube.googleapis.com --project=<PROJECT_NUMBER>`. This is the user's
  call on their own project — surface the link, don't flip it silently.

## The OAuth consent (user-driven)

`youtubeuploader` opens the browser to a Google consent URL and waits. The user picks the account
that owns your brand channel, clicks through the "unverified app" warning (Advanced → Go to
… (unsafe) — it's their own client), and approves.

**Known gotcha:** the client's registered redirect is `http://localhost` (port 80) but the CLI
listens on `-oAuthPort 8080`, so the redirect can 404 in the browser even though consent succeeded.
When that happens, copy the `code=...` param from the failed redirect URL and exchange it manually:

```bash
python3 scripts/youtube.py exchange --code "4/0A..." --secrets ~/path/to/client_secret_*.json --cache request.token
```

This writes `request.token` (a Go-oauth2-format token cache with a refresh token). Every later
command reuses and auto-refreshes it — no more browser.

## Upload

```bash
youtubeuploader \
  -filename video-yt.mp4 \
  -secrets ~/path/to/client_secret_*.json \
  -metaJSON meta.json \
  -cache request.token
```

Prints `Upload successful! Video ID: <id>`. `meta.json`:

```json
{
  "title": "<= 100 chars, lead with the top keyword>",
  "description": "First 2 lines matter most. Include the URL and docs link.\n\n#Hashtags at the end.",
  "tags": ["primary keyword", "secondary", "brand", "..."],
  "privacyStatus": "unlisted",
  "categoryId": "28"
}
```

Always upload `unlisted` first. Title/description should carry the SEO keywords for the page (run the
SEMrush/keyword step if you have one) — the video title is prime real estate.

## Admin operations (`scripts/youtube.py`)

```bash
# check status / privacy / title of a video
python3 scripts/youtube.py status  --id <VIDEO_ID> --secrets <secret> --cache request.token

# flip privacy (unlisted review copy -> public on approval; retire an old one -> unlisted/private)
python3 scripts/youtube.py privacy --id <VIDEO_ID> --to public --secrets <secret> --cache request.token

# update title / description / tags after upload
python3 scripts/youtube.py meta --id <VIDEO_ID> --meta meta.json --secrets <secret> --cache request.token
```

All of these refresh the access token from the cache automatically. If a call returns HTTP 401, the
token expired mid-session — the script refreshes and retries; if you're calling the API directly,
refresh first.

## Ship flow (the standard sequence)

1. Upload the new cut **unlisted**. Give the user the `youtu.be/<id>` link to review.
2. On approval: `privacy --to public` on the new one; set any superseded/silent version to
   `unlisted` (keep, don't delete — reversible) so there's a single canonical public video.
3. Update the Slack `your announcement channel` thread link to the shipped video.

## Limits

- **~6 uploads / 24h** on default quota. Bigger batches must span days — tell the user, don't fail silently.
- **No thumbnail via CLI.** Set it in Studio, or via a separate `thumbnails.set` API call (multipart).
- Uploads land on whichever channel the OAuth account has selected — confirm it's your channel
  (`status` returns `channelTitle`).
