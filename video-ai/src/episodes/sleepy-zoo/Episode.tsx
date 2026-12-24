import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Bed } from "./Bed";
import { Card } from "./Card";
import { HALF_SWING, HIT, REVEAL, order } from "./config";

/** Jeu de pause pour enfants : le lit, coupé net par une carte à chaque contact. */
export const SleepyZoo: React.FC = () => {
  const frame = useCurrentFrame();
  const distance = Math.abs((frame % HALF_SWING) - HIT);

  return (
    <AbsoluteFill>
      {distance <= REVEAL ? (
        <Card name={order[Math.floor(frame / HALF_SWING) % order.length]} />
      ) : (
        <Bed frame={frame} close={distance === REVEAL + 1} />
      )}
      <Audio src={staticFile("audio/sleepy-zoo.wav")} />
    </AbsoluteFill>
  );
};
