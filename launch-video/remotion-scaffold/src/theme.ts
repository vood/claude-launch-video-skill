export const COLORS = {
  bg: "#07070c",
  bgCard: "#101018",
  purple: "#8b5cf6",
  purpleSoft: "#a78bfa",
  text: "#f5f4f0",
  muted: "#a1a1b0",
  green: "#34d399",
  border: "rgba(255,255,255,0.10)",
};

export const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const FONT_MONO =
  '"SF Mono", ui-monospace, Menlo, Monaco, "Cascadia Mono", monospace';

export const FPS = 30;

// Scene lengths are sized to the voice-over clips (see scratchpad/vo):
// each scene = 0.4s lead-in + narration + ~0.8s tail, at 30fps.
export const SCENES = {
  title: 260,
  upload: 310,
  uploaded: 140,
  styles: 300,
  analyze: 120,
  result: 315,
  cta: 262,
};

export const TOTAL_DURATION = Object.values(SCENES).reduce((a, b) => a + b, 0);
