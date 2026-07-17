// EXAMPLE composition — this is the walkthrough template. Edit scene text,
// screenshots, and timings for your own video. See ../../SKILL.md.

import React from "react";
import { Composition, Series } from "remotion";
import {
  AnalyzeScene,
  CtaScene,
  ResultScene,
  StylesScene,
  TitleScene,
  UploadScene,
  UploadedScene,
} from "./scenes";
import { FPS, SCENES, TOTAL_DURATION } from "./theme";

const ToolWalkthrough: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={SCENES.title}>
      <TitleScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.upload}>
      <UploadScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.uploaded}>
      <UploadedScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.styles}>
      <StylesScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.analyze}>
      <AnalyzeScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.result}>
      <ResultScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={SCENES.cta}>
      <CtaScene />
    </Series.Sequence>
  </Series>
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ToolWalkthrough"
    component={ToolWalkthrough}
    durationInFrames={TOTAL_DURATION}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
