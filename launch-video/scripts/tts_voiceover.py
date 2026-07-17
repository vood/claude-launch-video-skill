#!/usr/bin/env python3
"""
Generate an emotive, scene-synced voice-over track for a launch/walkthrough video.

Pipeline:
  1. For each scene, call OpenAI gpt-4o-mini-tts (voice `ash`) WITH an `instructions`
     prompt for emotion — this is the difference between a lively read and a flat one.
  2. Place each clip at its scene's start time (+ a small lead-in) and mix into one track.
  3. Loudness-normalize the mix to broadcast level.

The result is written as an AAC .m4a you mux onto the rendered video (see video-production.md).

Scenes JSON (one object per scene, in order):
  [
    {"name": "title", "start_frame": 0,   "text": "Your headline goes here — one punchy line."},
    {"name": "value", "start_frame": 205, "text": "A second line that expands on the value."},
    ...
  ]
`start_frame` is the scene's first frame in the Remotion timeline (cumulative sum of SCENES at 30fps).

After generating, check each clip's printed duration: if `lead_in + clip > scene_length`, lengthen
that scene in src/theme.ts and re-render, then re-run this. Clips must fit their scenes or narration
gets clipped.

Usage:
  python3 tts_voiceover.py --scenes scenes.json --out vo/ \
      --api-key-file /path/to/.env.local \
      [--fps 30] [--lead-in 0.4] [--voice ash] [--total-seconds 57.9]

--api-key-file may be a plain key file or an .env file containing OPENAI_API_KEY=...
The OpenAI key is read at runtime and never printed.
"""
import argparse, json, os, re, subprocess, sys, urllib.request

INSTRUCTIONS = (
    "Speak like an upbeat, genuinely excited product-launch host. High energy and warmth, "
    "confident and punchy. Vary your pace, lean into the key phrases, smile through the delivery. "
    "Not flat, not robotic — sound thrilled to show this off."
)


def read_key(path):
    txt = open(path).read()
    m = re.search(r"OPENAI_API_KEY\s*=\s*['\"]?([^'\"\s]+)", txt)
    if m:
        return m.group(1)
    # otherwise assume the file is the bare key
    return txt.strip()


def tts(key, text, voice, out_path):
    body = json.dumps({
        "model": "gpt-4o-mini-tts", "voice": voice, "input": text,
        "instructions": INSTRUCTIONS, "response_format": "mp3", "speed": 1.0,
    }).encode()
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/speech", data=body,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        open(out_path, "wb").write(r.read())


def dur(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path])
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scenes", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--api-key-file", required=True)
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--lead-in", type=float, default=0.4, help="seconds after scene start before VO")
    ap.add_argument("--voice", default="ash")
    ap.add_argument("--total-seconds", type=float, default=None,
                    help="pad the final track to this length; defaults to last clip end + 1s")
    args = ap.parse_args()

    key = read_key(args.api_key_file)
    scenes = json.load(open(args.scenes))
    os.makedirs(args.out, exist_ok=True)

    clips = []  # (path, start_seconds)
    last_end = 0.0
    for i, sc in enumerate(scenes):
        path = os.path.join(args.out, f"s{i}.mp3")
        tts(key, sc["text"], args.voice, path)
        d = dur(path)
        start = sc["start_frame"] / args.fps + args.lead_in
        end = start + d
        last_end = max(last_end, end)
        fits = "" if "next_start_frame" not in sc else (
            " OK" if end <= sc["next_start_frame"] / args.fps else " *** OVERFLOWS SCENE ***")
        print(f"  {sc.get('name', i)}: {d:.2f}s  start={start:.2f}s  end={end:.2f}s{fits}")
        clips.append((path, start))

    total = args.total_seconds if args.total_seconds else last_end + 1.0

    # Build the ffmpeg filter: delay each clip to its start, mix without volume reduction,
    # pad to total, loudness-normalize.
    inputs, filters, labels = [], [], []
    for i, (path, start) in enumerate(clips):
        inputs += ["-i", path]
        ms = int(round(start * 1000))
        filters.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
        labels.append(f"[a{i}]")
    mix = (
        "".join(labels)
        + f"amix=inputs={len(clips)}:normalize=0,"
        + f"apad=whole_dur={total:.3f},"
        + "loudnorm=I=-15:TP=-1.5:LRA=11[out]"
    )
    filter_complex = ";".join(filters) + ";" + mix
    out_track = os.path.join(args.out, "voiceover-track.m4a")
    cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", filter_complex,
           "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", out_track]
    subprocess.run(cmd, check=True, capture_output=True)
    print(f"\nwrote {out_track}  ({dur(out_track):.2f}s)")


if __name__ == "__main__":
    main()
