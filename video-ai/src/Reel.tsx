import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { audio, colors } from "./config";
import { Benefits } from "./scenes/Benefits";
import { Cta } from "./scenes/Cta";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { Solution } from "./scenes/Solution";
import { OVERLAP, sceneFrames, sceneStarts } from "./timeline";

/**
 * Chaque scène dessine sa propre transition d'entrée par-dessus la précédente,
 * qui reste montée OVERLAP images de plus.
 */
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.ink }}>
    <Sequence
      name="1. Accroche"
      from={sceneStarts.hook}
      durationInFrames={sceneFrames.hook + OVERLAP}
    >
      <Hook duration={sceneFrames.hook} />
    </Sequence>
    <Sequence
      name="2. Problème"
      from={sceneStarts.problem}
      durationInFrames={sceneFrames.problem + OVERLAP}
    >
      <Problem duration={sceneFrames.problem} />
    </Sequence>
    <Sequence
      name="3. Solution"
      from={sceneStarts.solution}
      durationInFrames={sceneFrames.solution + OVERLAP}
    >
      <Solution duration={sceneFrames.solution} />
    </Sequence>
    <Sequence
      name="4. Bénéfices"
      from={sceneStarts.benefits}
      durationInFrames={sceneFrames.benefits}
    >
      <Benefits duration={sceneFrames.benefits} />
    </Sequence>
    <Sequence
      name="5. Appel à l'action"
      from={sceneStarts.cta}
      durationInFrames={sceneFrames.cta}
    >
      <Cta duration={sceneFrames.cta} />
    </Sequence>
    {audio.file ? (
      <Audio src={staticFile(audio.file)} volume={audio.volume} />
    ) : null}
  </AbsoluteFill>
);
