import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { OVERLAP, type SceneProps } from "../../timeline";
import { audioFile, colors } from "./config";
import { Cta } from "./scenes/Cta";
import { Hook } from "./scenes/Hook";
import { Join } from "./scenes/Join";
import { Leave } from "./scenes/Leave";
import { Name } from "./scenes/Name";
import { Redesign } from "./scenes/Redesign";
import { Trick } from "./scenes/Trick";
import { frames, starts } from "./timeline";

export const scenes: {
  key: keyof typeof frames;
  name: string;
  component: React.FC<SceneProps>;
}[] = [
  { key: "hook", name: "1-Hook", component: Hook },
  { key: "join", name: "2-Join", component: Join },
  { key: "leave", name: "3-Leave", component: Leave },
  { key: "name", name: "4-Name", component: Name },
  { key: "trick", name: "5-Trick", component: Trick },
  { key: "redesign", name: "6-Redesign", component: Redesign },
  { key: "cta", name: "7-CTA", component: Cta },
];

/** Épisode 1 de « Designed to Trick You ». */
export const CancelButton: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.plum }}>
    {scenes.map(({ key, name, component: Scene }) => (
      <Sequence
        key={key}
        name={name}
        from={starts[key]}
        durationInFrames={frames[key] + (key === "cta" ? 0 : OVERLAP)}
      >
        <Scene duration={frames[key]} />
      </Sequence>
    ))}
    {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
  </AbsoluteFill>
);
