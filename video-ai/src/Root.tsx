import React from "react";
import { Composition, Folder } from "remotion";
import { format } from "./config";
import {
  CancelButton,
  scenes as cancelScenes,
} from "./episodes/cancel-button/Episode";
import {
  frames,
  totalFrames as cancelFrames,
} from "./episodes/cancel-button/timeline";
import {
  cards,
  totalFrames as squadFrames,
  type PlayerName,
} from "./episodes/sleepy-squad/config";
import { SleepySquad, SquadCard } from "./episodes/sleepy-squad/Episode";
import { totalFrames as munchyFrames } from "./episodes/feed-munchy/config";
import { FeedMunchy } from "./episodes/feed-munchy/Episode";
import {
  cards as zooCards,
  totalFrames as zooFrames,
} from "./episodes/sleepy-zoo/config";
import type { AnimalName } from "./episodes/sleepy-zoo/draw";
import { Card as ZooCard } from "./episodes/sleepy-zoo/Card";
import { SleepyZoo } from "./episodes/sleepy-zoo/Episode";
import { zooFontReady } from "./episodes/sleepy-zoo/style";
import { totalFrames as futureFrames } from "./episodes/yamal-mbappe/config";
import { YamalMbappe } from "./episodes/yamal-mbappe/Episode";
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

const waitForZooFont = async () => {
  await zooFontReady;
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
    <Composition
      id="CancelButton"
      component={CancelButton}
      durationInFrames={cancelFrames}
      calculateMetadata={waitForFont}
      {...format}
    />
    <Folder name="CancelButton-Scenes">
      {cancelScenes.map(({ key, name, component }) => (
        <Composition
          key={key}
          id={`CancelButton-${name}`}
          component={component}
          durationInFrames={frames[key]}
          calculateMetadata={waitForFont}
          defaultProps={{ duration: frames[key] }}
          {...format}
        />
      ))}
    </Folder>
    <Composition
      id="SleepySquad"
      component={SleepySquad}
      durationInFrames={squadFrames}
      calculateMetadata={waitForFont}
      {...format}
    />
    <Folder name="SleepySquad-Cards">
      {(Object.keys(cards) as PlayerName[]).map((name) => (
        <Composition
          key={name}
          id={`SquadCard-${name}`}
          component={SquadCard}
          durationInFrames={1}
          calculateMetadata={waitForFont}
          defaultProps={{ name }}
          {...format}
        />
      ))}
    </Folder>
    <Composition
      id="SleepyZoo"
      component={SleepyZoo}
      durationInFrames={zooFrames}
      calculateMetadata={waitForZooFont}
      {...format}
    />
    <Folder name="SleepyZoo-Cards">
      {(Object.keys(zooCards) as AnimalName[]).map((name) => (
        <Composition
          key={name}
          id={`ZooCard-${name}`}
          component={ZooCard}
          durationInFrames={1}
          calculateMetadata={waitForZooFont}
          defaultProps={{ name }}
          {...format}
        />
      ))}
    </Folder>
    <Composition
      id="FeedMunchy"
      component={FeedMunchy}
      durationInFrames={munchyFrames}
      calculateMetadata={waitForZooFont}
      defaultProps={{ platform: "instagram" as const }}
      {...format}
    />
    <Composition
      id="FeedMunchy-Short"
      component={FeedMunchy}
      durationInFrames={munchyFrames}
      calculateMetadata={waitForZooFont}
      defaultProps={{ platform: "youtube" as const }}
      {...format}
    />
    <Composition
      id="YamalMbappe"
      component={YamalMbappe}
      durationInFrames={futureFrames}
      calculateMetadata={waitForFont}
      {...format}
    />
  </>
);
