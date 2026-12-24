import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Bedroom } from "./Bedroom";
import { Card } from "./Card";
import { HALF_SWING, HIT, REVEAL, order, type PlayerName } from "./config";

/** Jeu de pause : le lit, coupé net par une carte à chaque contact. */
export const SleepySquad: React.FC = () => {
  const frame = useCurrentFrame();
  const distance = Math.abs((frame % HALF_SWING) - HIT);
  const player = order[Math.floor(frame / HALF_SWING) % order.length];

  return (
    <AbsoluteFill>
      {distance <= REVEAL ? (
        <Card name={player} />
      ) : (
        <Bedroom frame={frame} close={distance === REVEAL + 1} />
      )}
      <Audio src={staticFile("audio/sleepy-squad.wav")} />
    </AbsoluteFill>
  );
};

/** Aperçu d'une carte seule, dans le Studio. */
export const SquadCard: React.FC<{ readonly name: PlayerName }> = ({
  name,
}) => <Card name={name} />;
