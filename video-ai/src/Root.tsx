import React from "react";
import { Composition, Folder } from "remotion";
import { format } from "./config";
import { fontReady } from "./font";
import { Reel } from "./Reel";
import { Benefits } from "./scenes/Benefits";
import { Cta } from "./scenes/Cta";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { Solution } from "./scenes/Solution";
import { sceneFrames, totalFrames } from "./timeline";

/** La taille des textes se mesure : la police doit être chargée avant. */
const waitForFont = async () => {
  await fontReady;
  return {};
};

const scenes = [
  { id: "Scene1-Accroche", component: Hook, frames: sceneFrames.hook },
  { id: "Scene2-Probleme", component: Problem, frames: sceneFrames.problem },
  { id: "Scene3-Solution", component: Solution, frames: sceneFrames.solution },
  { id: "Scene4-Benefices", component: Benefits, frames: sceneFrames.benefits },
  { id: "Scene5-CTA", component: Cta, frames: sceneFrames.cta },
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Reel"
      component={Reel}
      durationInFrames={totalFrames}
      calculateMetadata={waitForFont}
      {...format}
    />
    <Folder name="Scenes">
      {scenes.map(({ id, component, frames }) => (
        <Composition
          key={id}
          id={id}
          component={component}
          durationInFrames={frames}
          calculateMetadata={waitForFont}
          defaultProps={{ duration: frames }}
          {...format}
        />
      ))}
    </Folder>
  </>
);
