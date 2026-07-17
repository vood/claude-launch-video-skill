# Project configuration

Fill these in for your project. The skill reads these values instead of hardcoded ones.

| Setting | Value | Notes |
| --- | --- | --- |
| YouTube channel | `<YOUR_CHANNEL_ID>` | e.g. `UC…`. The OAuth account must have this channel selected. |
| OAuth client secret | `~/path/to/client_secret_*.json` | Google OAuth desktop/web client. Its redirect must include `http://localhost`. |
| GCP project number | `<PROJECT_NUMBER>` | The project the client belongs to. **YouTube Data API v3 must be enabled** on it. |
| Announcement channel | `<SLACK_CHANNEL_ID or Discord webhook>` | Where finished-video links get posted. |
| Video category | `28` | YouTube category id (28 = Science & Technology). |
| Product URL pattern | `https://yourproduct.com/...` | Used in captions, titles, and the page embed. |
| Brand colors | bg `#07070c`, accent `#8b5cf6`, text `#f5f4f0` | Swap for your brand in `remotion-scaffold/src/theme.ts`. |

## Voice

Default voice: OpenAI `ash` + an emotive `instructions` prompt (in `scripts/tts_voiceover.py`).
Alternatives: `nova` (bright), `coral` (warm), `fable` (animated), `verse` (dynamic), `onyx` (deep,
but goes flat without an `instructions` prompt).
