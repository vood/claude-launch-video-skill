// EXAMPLE composition — this is the walkthrough template. Edit scene text,
// screenshots, and timings for your own video. See ../../SKILL.md.

import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Badge, BrowserShot, Glow, Rise, SceneFade, UrlPill } from "./components";
import { COLORS, SCENES } from "./theme";

const TOOL_URL = "yourproduct.com/your-page";
const CRITIQUE =
  "This portrait excels in its subtle composition — the subject sits to the right, letting the soft, out-of-focus background add depth without distraction. The lighting is exquisite: a gentle glow from the left renders her skin and eyes with remarkable realism, creating a mood of serene introspection. To push it further, a touch of ambient light from the right would sculpt her far cheek and add three-dimensionality.";

// ————————————————————————————————— Scene 1: Title
export const TitleScene: React.FC = () => (
  <SceneFade duration={SCENES.title}>
    <Glow x="50%" y="32%" size={1400} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 40 }}>
      <Badge delay={5}>Free tool · No login</Badge>
      <Rise delay={12}>
        <div style={{ fontSize: 130, fontWeight: 850, color: COLORS.text, letterSpacing: -4, lineHeight: 1.02 }}>
          Your{" "}
          <span
            style={{
              background: `linear-gradient(90deg, ${COLORS.purpleSoft}, ${COLORS.purple})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Product
          </span>
        </div>
      </Rise>
      <Rise delay={26}>
        <div style={{ fontSize: 42, color: COLORS.muted, maxWidth: 1150 }}>
          Instant, expert feedback on any image — in seconds.
        </div>
      </Rise>
    </AbsoluteFill>
  </SceneFade>
);

// Caption used across the walkthrough scenes.
const Caption: React.FC<{ step?: number; text: string; delay?: number }> = ({ step, text, delay = 4 }) => (
  <Rise delay={delay}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      {step ? (
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 16,
            background: COLORS.purple,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            fontWeight: 800,
            boxShadow: `0 0 40px ${COLORS.purple}88`,
            flexShrink: 0,
          }}
        >
          {step}
        </div>
      ) : null}
      <div style={{ fontSize: 56, fontWeight: 800, color: COLORS.text, letterSpacing: -1.5 }}>{text}</div>
    </div>
  </Rise>
);

// ————————————————————————————————— Scene 2: Upload
export const UploadScene: React.FC = () => (
  <SceneFade duration={SCENES.upload}>
    <Glow x="18%" y="22%" />
    <AbsoluteFill style={{ padding: "90px 110px" }}>
      <Caption step={1} text="Drop in any artwork" delay={4} />
      <Rise delay={16} style={{ marginTop: 22 }}>
        <div style={{ fontSize: 32, color: COLORS.muted }}>Photo, painting, or AI art — JPEG, PNG, or WEBP.</div>
      </Rise>
      <div style={{ position: "absolute", right: -40, bottom: -150 }}>
        <BrowserShot src="tool-empty.png" delay={22} width={1250} urlLabel={TOOL_URL} />
      </div>
    </AbsoluteFill>
  </SceneFade>
);

// ————————————————————————————————— Scene 3: Uploaded
export const UploadedScene: React.FC = () => (
  <SceneFade duration={SCENES.uploaded}>
    <Glow x="82%" y="24%" />
    <AbsoluteFill style={{ padding: "90px 110px" }}>
      <Caption step={2} text="It loads in one click" delay={4} />
      <div style={{ position: "absolute", right: -40, bottom: -150 }}>
        <BrowserShot src="tool-uploaded.png" delay={16} width={1250} urlLabel={TOOL_URL} />
      </div>
    </AbsoluteFill>
  </SceneFade>
);

// ————————————————————————————————— Scene 4: Styles
const STYLES = [
  "🔍 Detailed",
  "🛠️ Constructive",
  "🎨 Artistic",
  "📜 Historical",
  "😊 Positive",
  "😂 Humorous",
  "😏 Sarcastic",
];

export const StylesScene: React.FC = () => (
  <SceneFade duration={SCENES.styles}>
    <Glow x="30%" y="70%" />
    <AbsoluteFill style={{ padding: "90px 110px", justifyContent: "center" }}>
      <Caption step={3} text="Pick your critique style" delay={4} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 60, maxWidth: 1500 }}>
        {STYLES.map((s, i) => (
          <Rise key={s} delay={16 + i * 7}>
            <div
              style={{
                padding: "26px 44px",
                borderRadius: 999,
                background: COLORS.bgCard,
                border: `2px solid ${i === 0 ? COLORS.purple : COLORS.border}`,
                color: COLORS.text,
                fontSize: 44,
                fontWeight: 650,
                boxShadow: i === 0 ? `0 0 50px ${COLORS.purple}55` : "none",
              }}
            >
              {s}
            </div>
          </Rise>
        ))}
      </div>
      <Rise delay={64} style={{ marginTop: 44 }}>
        <div style={{ fontSize: 30, color: COLORS.muted }}>From a gentle nudge to a brutally honest roast.</div>
      </Rise>
    </AbsoluteFill>
  </SceneFade>
);

// ————————————————————————————————— Scene 5: Analyze
export const AnalyzeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 7) * 0.02;
  return (
    <SceneFade duration={SCENES.analyze}>
      <Glow x="50%" y="45%" size={1300} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 60 }}>
        <Caption text="Then hit Analyze" delay={4} />
        <div style={{ transform: `scale(${pulse})` }}>
          <div
            style={{
              padding: "34px 90px",
              borderRadius: 20,
              background: COLORS.purple,
              color: "white",
              fontSize: 52,
              fontWeight: 750,
              boxShadow: `0 0 80px ${COLORS.purple}88`,
            }}
          >
            Analyze Image
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

// ————————————————————————————————— Scene 6: Result
const CritiquePanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 14, fps, config: { damping: 200 } });
  const words = CRITIQUE.split(" ");
  const shown = Math.floor(
    interpolate(frame, [26, 240], [0, words.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  return (
    <div
      style={{
        width: 1580,
        borderRadius: 24,
        background: "#f7f6f2",
        boxShadow: "0 50px 140px rgba(0,0,0,0.6)",
        padding: 44,
        display: "flex",
        gap: 44,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 50}px)`,
      }}
    >
      <Img
        src={staticFile("sample-art.png")}
        style={{ width: 420, height: 420, borderRadius: 16, objectFit: "cover", flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: "#8a8378",
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 20,
          }}
        >
          Your critique
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.5, color: "#15151a", fontWeight: 450 }}>
          {words.slice(0, shown).join(" ")}
          <span style={{ color: COLORS.purple }}>{shown < words.length ? " ▍" : ""}</span>
        </div>
      </div>
    </div>
  );
};

export const ResultScene: React.FC = () => (
  <SceneFade duration={SCENES.result}>
    <Glow x="50%" y="50%" size={1500} />
    <AbsoluteFill style={{ padding: "70px 110px" }}>
      <Caption text="An expert critique in seconds" delay={4} />
      <div style={{ marginTop: 50, display: "flex", justifyContent: "center" }}>
        <CritiquePanel />
      </div>
    </AbsoluteFill>
  </SceneFade>
);

// ————————————————————————————————— Scene 7: CTA
export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 9) * 0.012;
  return (
    <SceneFade duration={SCENES.cta}>
      <Glow x="50%" y="45%" size={1500} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 46, textAlign: "center" }}>
        <Rise delay={4}>
          <div style={{ fontSize: 104, fontWeight: 850, color: COLORS.text, letterSpacing: -3 }}>Try it free.</div>
        </Rise>
        <div style={{ transform: `scale(${pulse})` }}>
          <UrlPill url={TOOL_URL} delay={16} fontSize={44} />
        </div>
        <Rise delay={28}>
          <div style={{ fontSize: 30, color: COLORS.muted }}>No login. No credit card. Just drop an image.</div>
        </Rise>
      </AbsoluteFill>
    </SceneFade>
  );
};
