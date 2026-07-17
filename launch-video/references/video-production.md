# Video Production (screenshots → Remotion → render)

## Capturing screenshots (Playwright on prod)

Drive production (`https://yourproduct.com/...`) at 1920×1080 and screenshot the real UI. For a tool
walkthrough, actually use the tool (fill the input, trigger the output) so the video shows genuine
product behavior.

**Always hide the promo banner first** — it's a full-width bar near the top containing the text
"Limited Time". It reflows the hero and dates the screenshot. Hide it before every shot:

```js
document.querySelectorAll('a,div,section').forEach(d => {
  const r = d.getBoundingClientRect();
  if (d.textContent && d.textContent.includes('Limited Time') && r.height < 80 && r.height > 0 && r.width > 900) {
    d.style.display = 'none';
  }
});
```

Other gotchas: scroll with wheel events (`page.mouse.wheel`) and wait between shots so IntersectionObserver
reveal animations fire; the page auto-scrolls to top on some navigations — re-navigate if a shot comes back blank.

## Remotion project

Copy the scratchpad `remotion-scaffold` project as the scaffold. Structure:

- `src/theme.ts` — colors, fonts, and `SCENES` (a map of scene name → **frame count** at 30fps).
  `TOTAL_DURATION` sums them. This is where you re-time scenes to fit narration.
- `src/components.tsx` — reusable pieces: `SceneFade`, `Glow`, `Rise` (spring rise-in), `BrowserShot`
  (browser chrome + Ken Burns zoom around a screenshot), `StepHeader`, `UrlPill`.
- `src/scenes.tsx` — one component per scene, composed into the timeline.
- `public/` — the screenshots (`staticFile('shot-*.png')`).

Brand: dark background `#07070c`, purple accent `#8b5cf6`, off-white text. Keep motion calm — spring
rise-ins, slow zooms, cross-fades. Preview single frames before rendering the whole thing:

```bash
npx remotion still src/index.ts <CompositionId> out/preview-<frame>.png --frame=<frame>
```

## Render, mux, encode

```bash
# 1. render the silent video (master quality)
npx remotion render src/index.ts <CompositionId> out/video-master-silent.mp4 --codec=h264 --overwrite

# 2. mux the voice-over track on (video copied, no re-encode)
ffmpeg -y -i out/video-master-silent.mp4 -i vo/voiceover-track.m4a \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest out/video-master.mp4

# 3. encode the upload cut (< 10 MB; flat UI compresses well)
ffmpeg -y -i out/video-master.mp4 \
  -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 160k out/video-yt.mp4

# sanity: audio should be present, mean ~ -16 dB, max < 0 (no clipping)
ffmpeg -i out/video-yt.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
```

Extract a poster frame for the page embed from a clean title/hero moment (e.g. `-ss 3`):

```bash
ffmpeg -y -ss 3 -i out/video-master.mp4 -frames:v 1 -q:v 3 public/<page>/poster.jpg
```
