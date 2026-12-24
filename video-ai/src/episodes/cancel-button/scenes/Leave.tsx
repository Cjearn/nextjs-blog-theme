import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { Camera } from "../../../components/Camera";
import { RisingPanel } from "../../../components/RisingPanel";
import { safeZone } from "../../../config";
import { EASE_IN, EASE_IN_OUT, EASE_POP, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor } from "../ui/Cursor";
import { Note } from "../ui/Note";
import { Reveal } from "../ui/Reveal";
import { TrapCard, optionPoint } from "../ui/TrapCard";
import { uiText } from "../ui/style";

const { pages: pageCues, clicks, summary, spoken } = cues.leave;
const { pages, counters, title, note } = texts.leave;

const optionCues = pages.flatMap((page, p) =>
  page.options.map((_, i) => pageCues[p] + 5 + i * 3),
);
// L'option visée par chacun des six clics
const targets = [
  { page: 0, option: 2 },
  { page: 0, option: 3 },
  { page: 1, option: 3 },
  { page: 2, option: 1 },
  { page: 2, option: 3 },
  { page: 3, option: 2 },
].map(({ page, option }) => optionPoint(option, pages[page].options.length));

const reached = (frame: number, list: number[]) =>
  list.filter((at) => frame >= at).length;

/** Compteur en colonne pendant la course, puis en ligne géante au bilan. */
const Counter: React.FC<{
  readonly index: number;
  readonly hits: number[];
  readonly exitAt: number;
}> = ({ index, hits, exitAt }) => {
  const frame = useCurrentFrame();
  const t = progress(frame, summary + index * 5, 20, EASE_IN_OUT);
  const enter = progress(frame, pageCues[0] - 2 + index * 3, 16, EASE_POP);
  const value = reached(frame, hits);
  const last = hits[value - 1] ?? 0;
  const said = spoken[index];
  const bump = Math.max(
    value ? 1 - progress(frame, last, 8) : 0,
    // Le chiffre réagit quand la voix le prononce
    frame >= said - 3
      ? progress(frame, said - 3, 4) * (1 - progress(frame, said + 2, 12)) * 1.6
      : 0,
  );
  const color = interpolateColors(t, [0, 1], [colors.plum, colors.blush]);
  const column = safeZone.left + index * 305;
  const row = 450 + index * 335;
  const exit = progress(frame, exitAt + index * 2, 9, EASE_IN) * -1700;

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: mix(column, safeZone.left, t),
          top: mix(235, row, t),
          translate: `0 ${exit}px`,
          transformOrigin: "0% 100%",
          scale: enter * (1 + bump * 0.1),
          ...uiText(mix(230, 350, t), colors.hot),
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
      <div
        style={{
          position: "absolute",
          left: mix(column + 6, safeZone.left + 400, t),
          top: mix(462, row + 150, t),
          translate: `0 ${exit}px`,
          opacity: enter,
          ...uiText(mix(68, 158, t), color),
        }}
      >
        {counters[index]}
      </div>
    </>
  );
};

/** Scène 3 : quatre pages s'empilent sous le curseur, puis le bilan. */
export const Leave: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const fall = progress(frame, summary - 4, 16, EASE_IN);
  const lastTarget = targets[targets.length - 1];

  return (
    <RisingPanel>
      <Artboard base={colors.blush} dot={colors.plum} />
      <Camera duration={duration} to={1.03}>
        <Block
          lines={title}
          at={6}
          exitAt={pageCues[0] - 6}
          max={300}
          top={760}
          color={colors.plum}
        />
        <AbsoluteFill
          style={{ translate: `0 ${fall * 1500}px`, rotate: `${fall * 9}deg` }}
        >
          {pages.map((page, i) => (
            <TrapCard
              key={i}
              page={page}
              enterAt={pageCues[i]}
              rotation={[-2, 2.5, -3.5, 1][i]}
              offset={[0, 14, -10, 0][i]}
            />
          ))}
        </AbsoluteFill>
      </Camera>
      <Reveal x={lastTarget.x} y={lastTarget.y} at={summary - 6} length={16}>
        <Artboard base={colors.plum} dot={colors.blush} opacity={0.14} />
      </Reveal>
      {[pageCues, clicks, optionCues].map((hits, i) => (
        <Counter key={i} index={i} hits={hits} exitAt={duration - 12} />
      ))}
      <Block
        lines={[texts.leave.summary]}
        at={summary + 12}
        exitAt={duration - 20}
        top={262}
        color={colors.white}
      />
      <Note
        text={note}
        color={frame < summary ? colors.plum : colors.blush}
        enterAt={pageCues[0]}
      />
      <Cursor
        stops={[
          { at: 0, x: 1130, y: 1500 },
          ...targets.map((point, i) => ({
            at: clicks[i] - 3,
            travel: Math.min(16, i ? clicks[i] - clicks[i - 1] - 4 : 16),
            ...point,
          })),
          { at: summary + 14, x: 1130, y: 1700, travel: 14 },
        ]}
        clicks={clicks}
      />
    </RisingPanel>
  );
};
