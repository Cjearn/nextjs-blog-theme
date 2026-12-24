import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { format } from "../../../config";
import { EASE_IN_OUT, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { CursorShape } from "../ui/Cursor";
import { mazeWalls, routeUntil } from "../ui/maze";

const { name, punchline } = cues.name;

/** Scène 4 : la caméra recule, le parcours était un labyrinthe. */
export const Name: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const back = progress(frame, 0, 58, EASE_IN_OUT);
  const route = routeUntil(
    progress(frame, 6, duration - 20, Easing.inOut(Easing.quad)),
  );
  const tip = route[route.length - 1];
  const zoom = mix(3.4, 0.93, back) * (1 + frame * 0.0003);
  // De près, la caméra suit le curseur ; de loin, elle cadre l'ensemble
  const focus = 1 - back;

  return (
    <AbsoluteFill>
      <Artboard base={colors.plum} dot={colors.blush} opacity={0.14} />
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute", opacity: progress(frame, 0, 10) }}
      >
        <g
          transform={`translate(${mix(525, 540, focus)} ${mix(1300, 1130, focus)}) scale(${zoom}) rotate(${mix(-24, 0, back)}) translate(${-tip.x * focus} ${-tip.y * focus})`}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={mazeWalls} stroke={colors.blush} strokeWidth={9} />
          <polyline
            points={route.map(({ x, y }) => `${x},${y}`).join(" ")}
            stroke={colors.hot}
            strokeWidth={17}
          />
          <CursorShape x={tip.x} y={tip.y} size={mix(0.45, 0.8, back)} light />
        </g>
      </svg>
      {/* Ombre portée du titre, tant que le labyrinthe passe derrière */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(${colors.plum} 28%, transparent 48%)`,
          opacity: 1 - back * 0.4,
        }}
      />
      <Block
        lines={texts.name.question}
        at={8}
        exitAt={name - 13}
        color={colors.white}
      />
      <Block
        lines={texts.name.name}
        at={name}
        max={420}
        top={215}
        color={colors.hot}
      />
      <Block
        lines={texts.name.punchline}
        at={punchline}
        max={150}
        top={590}
        stagger={9}
        color={colors.white}
      />
    </AbsoluteFill>
  );
};
