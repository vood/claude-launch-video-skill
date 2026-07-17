# Embed on the page + announce in Slack

## Click-to-play embed (facade)

Never mount a YouTube iframe on initial load — it pulls heavy third-party JS and hurts the page.
Use a **facade**: a poster image + play button, and only swap in the iframe when the user clicks.
This is a client component; reuse the marketing `Section` + `BlurFade` wrappers so it matches the page.

Poster: a frame rendered from the video (see `video-production.md`), stored in `public/<page>/…jpg`
— no external image dependency. Embed with `youtube-nocookie.com`.

```tsx
const YOUTUBE_ID = "<id>";

function VideoSection() {
  const [playing, setPlaying] = useState(false);
  return (
    <Section id="demo" label="See it in action" heading="…" description="…">
      <BlurFade delay={0.1} inView>
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-card/45 shadow-2xl shadow-primary/10">
          <div className="relative aspect-video">
            {playing ? (
              <iframe
                className="absolute inset-0 size-full"
                src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0`}
                title="…" allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              />
            ) : (
              <button type="button" onClick={() => setPlaying(true)} aria-label="Play the walkthrough"
                className="group absolute inset-0 size-full cursor-pointer">
                <Image src="/<page>/poster.jpg" alt="…" fill sizes="(max-width: 768px) 100vw, 896px"
                  className="object-cover transition duration-200 group-hover:brightness-90" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-20 items-center justify-center rounded-full bg-primary/90 shadow-lg shadow-primary/30 transition group-hover:scale-110">
                    <Play className="ml-1 size-8 fill-white text-white" />
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
      </BlurFade>
    </Section>
  );
}
```

No CSP change is needed (the app already embeds YouTube elsewhere). Verify on the Vercel preview,
not a local dev server (the user runs their own dev server — don't start one).

## Slack announcement

Post to your announcement channel (`<YOUR_ANNOUNCE_CHANNEL>`). If there's an existing launch thread, reply in it with the
video link (`slack_send_message` with `thread_ts`), optionally `reply_broadcast: true`. When a video
is swapped (e.g. a voice-over version replaces a silent one), post a short update in the same thread
with the new link so the canonical link is current.
