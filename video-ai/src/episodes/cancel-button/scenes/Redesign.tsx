import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { Camera } from "../../../components/Camera";
import { format, safeZone } from "../../../config";
import { SAFE_WIDTH, fitLines } from "../../../font";
import { EASE_IN, EASE_IN_OUT, EASE_POP, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor, pressAt } from "../ui/Cursor";
import { Reveal } from "../ui/Reveal";
import { CARD, Card, INNER, optionBox, optionStyle } from "../ui/TrapCard";
import { uiText } from "../ui/style";
import { LEAVE_LINK } from "./Trick";

const { edit, deletes, equalize, steps, click } = cues.redesign;
const page = texts.leave.pages[0];
const count = page.options.length;
const FINAL = { height: 560, y: 300, gap: 24, button: 160 };
const half = (INNER - FINAL.gap) / 2;
const cardLeft = safeZone.left + CARD.padding;

/** Les deux boutons qui survivent, d'inégaux à parfaitement égaux. */
const survivors = [
  { from: 0, label: texts.redesign.keep, x: 0 },
  { from: count - 1, label: texts.redesign.cancel, x: half + FINAL.gap },
];
/** Ordre de suppression : les deux distractions, puis l'ancien titre. */
const deleted = [1, 2];

/** Scène 6 : le curseur redessine la page, en direct. */
export const Redesign: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const equal = progress(frame, equalize, 20, EASE_IN_OUT);
  const appear = progress(frame, edit - 14, 18, EASE_POP);
  const retitle = progress(frame, deletes[2], 10, EASE_IN);
  const cleared = progress(frame, click + 1, 5);
  const done = progress(frame, click + 6, 14, EASE_POP);
  const height = mix(CARD.height, FINAL.height, equal);
  const top = mix(CARD.top, 700, equal);
  const guides =
    progress(frame, equalize + 14, 8) * (1 - progress(frame, steps[2] - 14, 8));
  const editing =
    progress(frame, edit, 8) * (1 - progress(frame, equalize + 18, 8));
  const buttonTop = top + CARD.padding + FINAL.y;
  const target = { x: cardLeft + half * 1.6 + FINAL.gap, y: buttonTop + 95 };
  const optionAt = (i: number) => {
    const box = optionBox(i, count);
    return {
      x: cardLeft + box.x + box.width * 0.6,
      y: CARD.top + CARD.padding + box.y + box.height * 0.5,
    };
  };

  return (
    <Reveal {...LEAVE_LINK}>
      <Artboard base={colors.mint} dot={colors.plum} />
      <Camera duration={duration} to={1.03}>
        <Block
          lines={texts.redesign.title}
          at={6}
          exitAt={steps[0] - 6}
          max={165}
          color={colors.plum}
        />
        {texts.redesign.steps.map((lines, i) => (
          <Block
            key={i}
            lines={lines}
            at={steps[i]}
            exitAt={steps[i + 1] ? steps[i + 1] - 7 : undefined}
            max={i === 2 ? 420 : 230}
            color={colors.plum}
          />
        ))}
        <Card
          height={height}
          top={top}
          style={{ scale: appear, opacity: Math.min(1, appear * 2) }}
        >
          <div style={{ opacity: 1 - cleared }}>
            {/* Ancien titre, supprimé, puis le nouveau */}
            {[page.title, texts.redesign.cardTitle].map((title, i) => {
              const t = i
                ? progress(frame, deletes[2] + 8, 14, EASE_POP)
                : 1 - retitle;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    transformOrigin: "0% 50%",
                    opacity: Math.min(1, t * 1.5),
                    scale: mix(0.8, 1, t),
                    whiteSpace: "pre",
                    ...uiText(fitLines(title, 128, INNER), colors.plum),
                    lineHeight: 0.95,
                  }}
                >
                  {title.join("\n")}
                </div>
              );
            })}
            {deleted.map((option, i) => {
              const box = optionBox(option, count);
              const gone = progress(frame, deletes[i], 9, EASE_IN);
              return (
                <div
                  key={option}
                  style={{
                    position: "absolute",
                    left: box.x,
                    top: box.y,
                    width: box.width,
                    height: box.height,
                    borderRadius: 34,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    whiteSpace: "nowrap",
                    scale: 1 - gone,
                    rotate: `${gone * (i ? 20 : -20)}deg`,
                    ...optionStyle(option, count),
                  }}
                >
                  {page.options[option]}
                </div>
              );
            })}
            {survivors.map(({ from, label, x }, i) => {
              const box = optionBox(from, count);
              const start = i ? colors.mute : colors.white;
              const press = i ? pressAt(frame, [click]) : 0;
              return (
                <div
                  key={label}
                  style={{
                    position: "absolute",
                    left: mix(box.x, x, equal),
                    top: mix(box.y, FINAL.y, equal),
                    width: mix(box.width, half, equal),
                    height: mix(box.height, FINAL.button, equal),
                    borderRadius: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    whiteSpace: "nowrap",
                    scale: 1 - press * 0.08,
                    ...uiText(
                      mix(i ? 48 : 96, 68, equal),
                      interpolateColors(equal, [0, 1], [start, colors.white]),
                    ),
                    backgroundColor: interpolateColors(
                      equal,
                      [0, 1],
                      [i ? colors.white : colors.hot, colors.plum],
                    ),
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      opacity: 1 - equal * 2,
                      textDecoration: i ? "underline" : undefined,
                    }}
                  >
                    {page.options[from]}
                  </span>
                  <span
                    style={{ position: "absolute", opacity: equal * 2 - 1 }}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          {/* Confirmation */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              gap: 44,
              opacity: Math.min(1, done),
            }}
          >
            <svg width={230} height={230} viewBox="-115 -115 230 230">
              <circle r={110 * done} fill={colors.mint} />
              <path
                d="M-50 4 L-14 40 L54 -36"
                fill="none"
                stroke={colors.plum}
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - progress(frame, click + 10, 12)}
              />
            </svg>
            <div
              style={{
                whiteSpace: "pre",
                ...uiText(
                  fitLines(texts.redesign.success, 128, INNER - 280),
                  colors.plum,
                ),
                lineHeight: 1,
              }}
            >
              {texts.redesign.success.join("\n")}
            </div>
          </div>
        </Card>
        <svg
          width={format.width}
          height={format.height}
          style={{ position: "absolute" }}
        >
          {/* Cadre de sélection du logiciel de design */}
          <g opacity={editing} stroke={colors.hot} fill="none" strokeWidth={7}>
            <rect
              x={safeZone.left - 14}
              y={top - 14}
              width={SAFE_WIDTH + 28}
              height={height + 28}
              strokeDasharray="22 16"
              strokeDashoffset={-frame * 1.5}
            />
            {[0, 1].flatMap((cx) =>
              [0, 1].map((cy) => (
                <rect
                  key={`${cx}${cy}`}
                  x={safeZone.left - 32 + cx * (SAFE_WIDTH + 28)}
                  y={top - 32 + cy * (height + 28)}
                  width={36}
                  height={36}
                  fill={colors.white}
                />
              )),
            )}
          </g>
          {/* Repères : même hauteur, même largeur */}
          <g opacity={guides} stroke={colors.hot} strokeWidth={6}>
            {[buttonTop, buttonTop + FINAL.button].map((y) => (
              <line
                key={y}
                x1={540 - 540 * guides}
                x2={540 + 540 * guides}
                y1={y}
                y2={y}
                strokeDasharray="20 14"
              />
            ))}
            {[0, half + FINAL.gap].map((x) => (
              <path
                key={x}
                d={`M${cardLeft + x + 8} ${buttonTop + FINAL.button + 10} v32 m0 -16 h${half - 16} m0 -16 v32`}
                fill="none"
                strokeWidth={8}
              />
            ))}
          </g>
        </svg>
      </Camera>
      <Cursor
        stops={[
          { at: 0, ...LEAVE_LINK },
          { at: deletes[0] - 3, ...optionAt(1), travel: 16 },
          { at: deletes[1] - 2, ...optionAt(2), travel: 7 },
          { at: deletes[2] - 2, x: 560, y: CARD.top + 170, travel: 7 },
          { at: equalize - 2, x: 940, y: CARD.top + CARD.height, travel: 12 },
          {
            at: equalize + 20,
            x: 940,
            y: 700 + FINAL.height,
            travel: 20,
          },
          { at: steps[1] + 24, x: 860, y: 1370, travel: 16 },
          { at: click - 4, ...target, travel: 20 },
          { at: click + 30, x: 860, y: 1370, travel: 18 },
        ]}
        clicks={[...deletes, click]}
        ring={colors.hot}
      />
    </Reveal>
  );
};
