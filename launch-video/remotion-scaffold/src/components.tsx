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
import { COLORS, FONT_MONO, FONT_SANS } from "./theme";

export const SceneFade: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 12, duration - 12, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity, fontFamily: FONT_SANS }}>
      {children}
    </AbsoluteFill>
  );
};

export const Glow: React.FC<{ x: string; y: string; size?: number; color?: string }> = ({
  x,
  y,
  size = 900,
  color = COLORS.purple,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      transform: "translate(-50%, -50%)",
      background: `radial-gradient(circle, ${color}33 0%, transparent 65%)`,
      pointerEvents: "none",
    }}
  />
);

export const Badge: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 26px",
        borderRadius: 999,
        border: `1px solid ${COLORS.purple}66`,
        background: `${COLORS.purple}1a`,
        color: COLORS.purpleSoft,
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: 4,
        textTransform: "uppercase",
        opacity: s,
        transform: `translateY(${(1 - s) * 20}px)`,
      }}
    >
      {children}
    </div>
  );
};

// Rises and fades in with a spring, starting at `delay` frames.
export const Rise: React.FC<{
  delay: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div style={{ opacity: s, transform: `translateY(${(1 - s) * 36}px)`, ...style }}>
      {children}
    </div>
  );
};

// A browser-chrome frame around a screenshot with a slow Ken Burns zoom.
export const BrowserShot: React.FC<{
  src: string;
  delay?: number;
  width?: number;
  panX?: number;
  urlLabel?: string;
}> = ({ src, delay = 0, width = 1150, panX = 0, urlLabel = "yourproduct.com" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.07]);
  const pan = interpolate(frame, [0, durationInFrames], [0, panX]);
  return (
    <div
      style={{
        width,
        borderRadius: 18,
        overflow: "hidden",
        border: `1px solid ${COLORS.border}`,
        boxShadow: `0 40px 120px rgba(0,0,0,0.65), 0 0 90px ${COLORS.purple}22`,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 60}px)`,
        background: "#1a1a22",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 20px",
          background: "#16161e",
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ff5f57" }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#febc2e" }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#28c840" }} />
        <div
          style={{
            marginLeft: 18,
            padding: "6px 18px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.07)",
            color: COLORS.muted,
            fontSize: 20,
            fontFamily: FONT_MONO,
          }}
        >
          {urlLabel}
        </div>
      </div>
      <div style={{ overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            display: "block",
            transform: `scale(${zoom}) translateX(${pan}px)`,
            transformOrigin: "50% 30%",
          }}
        />
      </div>
    </div>
  );
};

export const StepHeader: React.FC<{ step: number; title: string; delay?: number }> = ({
  step,
  title,
  delay = 0,
}) => (
  <Rise delay={delay}>
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: COLORS.purple,
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 40,
          fontWeight: 800,
          boxShadow: `0 0 50px ${COLORS.purple}88`,
          flexShrink: 0,
        }}
      >
        {step}
      </div>
      <div style={{ fontSize: 64, fontWeight: 800, color: COLORS.text, letterSpacing: -1.5 }}>
        {title}
      </div>
    </div>
  </Rise>
);

export const UrlPill: React.FC<{ url: string; delay?: number; fontSize?: number }> = ({
  url,
  delay = 0,
  fontSize = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, mass: 0.8 } });
  return (
    <div
      style={{
        display: "inline-block",
        padding: "26px 44px",
        borderRadius: 18,
        background: COLORS.bgCard,
        border: `2px solid ${COLORS.purple}`,
        color: COLORS.text,
        fontFamily: FONT_MONO,
        fontSize,
        boxShadow: `0 0 70px ${COLORS.purple}44`,
        opacity: Math.min(1, s),
        transform: `scale(${0.9 + s * 0.1})`,
      }}
    >
      {url}
    </div>
  );
};
