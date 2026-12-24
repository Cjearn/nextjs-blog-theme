import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { EASE_IN, EASE_POP, mix, progress } from "../../motion";
import { fit, zooText } from "../sleepy-zoo/style";
import { Card } from "./Card";
import {
  END,
  HOOK,
  PAUSE,
  beats,
  catches,
  outros,
  questions,
  texts,
  toss,
  totalFrames,
  type Platform,
} from "./config";
import {
  INK,
  cookie,
  letterCookie,
  monster,
  shapeCookie,
  type Mood,
} from "./draw";

const TABLE = 1110;
const MUNCHY = { width: 754, height: 783 };
const MOUTH = { x: 540, y: 880 };
const OPTION = { y: 1295, size: 262, gap: 312 };
const CHEW = 26;

const Drawing: React.FC<{
  readonly html: string;
  readonly style?: React.CSSProperties;
}> = ({ html, style }) => (
  <div style={style} dangerouslySetInnerHTML={{ __html: html }} />
);

const Bubble: React.FC<{ readonly text: string; readonly pop: number }> = ({
  text,
  pop,
}) => (
  <div
    style={{
      position: "absolute",
      left: 80,
      width: 920,
      top: text.includes("\n") ? 96 : 140,
      height: text.includes("\n") ? 270 : 210,
      borderRadius: 70,
      backgroundColor: "#FFFFFF",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transformOrigin: "50% 130%",
      scale: pop,
    }}
  >
    <svg
      width={90}
      height={70}
      style={{ position: "absolute", left: 415, bottom: -60 }}
    >
      <path d="M0 0 H90 L45 64 Z" fill="#FFFFFF" />
    </svg>
    <div
      style={{
        ...zooText(
          Math.min(...text.split("\n").map((l) => fit(l, 116, 800))),
          INK,
        ),
        whiteSpace: "pre",
        textAlign: "center",
      }}
    >
      {text.split("*").map((part, i) => (
        <span key={i} style={{ color: i % 2 ? "#D4215C" : INK }}>
          {part}
        </span>
      ))}
    </div>
  </div>
);

/** Texte sur la table, sous les réponses. */
const Line: React.FC<{
  readonly text: string;
  readonly y: number;
  readonly size: number;
  readonly pop?: number;
}> = ({ text, y, size, pop = 1 }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      width: "100%",
      textAlign: "center",
      scale: pop,
      ...zooText(fit(text, size, 900), INK),
    }}
  >
    {text}
  </div>
);

const spots: Record<string, [number, number][]> = {
  "2": [
    [-50, 0],
    [50, 0],
  ],
  "3": [
    [0, -50],
    [-52, 42],
    [52, 42],
  ],
  "4": [
    [-48, -48],
    [48, -48],
    [-48, 48],
    [48, 48],
  ],
};

/** Trajet en cloche vers la bouche. */
const flight = (t: number, from: { x: number; y: number }) => ({
  x: mix(from.x, MOUTH.x, t),
  y: mix(from.y, MOUTH.y, t) - 190 * Math.sin(t * Math.PI),
  scale: mix(1, 0.5, t),
});

const Options: React.FC<{ readonly index: number; readonly at: number }> = ({
  index,
  at,
}) => {
  const { id, options, right, fly } = questions[index];
  const revealed = progress(at, beats.answer, 8);
  return options.map((option, i) => {
    const x = 540 + (i - 1) * OPTION.gap;
    const enter = progress(at, 12 + i * 5, 12, EASE_POP);
    const good = i === right;
    const t = progress(at, fly, 14, EASE_IN);
    if (id === "count") {
      return (
        <div
          key={option}
          style={{
            position: "absolute",
            left: x - 140,
            top: OPTION.y - 140,
            width: 280,
            height: 280,
            scale: enter,
            opacity: good ? 1 : 1 - 0.75 * revealed,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              border: `14px solid ${good && revealed > 0 ? "#ffd23f" : "#8fd6ef"}`,
            }}
          />
          {spots[option].map(([dx, dy], k) => {
            // Un, deux, trois : chaque cookie grossit au moment où il est compté
            const from = { x: x + dx, y: OPTION.y + dy };
            const f = flight(
              good ? progress(at, fly + k * 4, 14, EASE_IN) : 0,
              from,
            );
            const lit =
              good && at >= 150 + k * 9 && at < 159 + k * 9 ? 1.35 : 1;
            return good && at >= fly + k * 4 + 14 ? null : (
              <Drawing
                key={k}
                html={cookie}
                style={{
                  position: "absolute",
                  left: 140 + f.x - x - 46,
                  top: 140 + f.y - OPTION.y - 46,
                  width: 92,
                  height: 92,
                  scale: f.scale * lit,
                }}
              />
            );
          })}
        </div>
      );
    }
    if (good && at >= fly + 14) return null;
    const f = flight(good ? t : 0, { x, y: OPTION.y });
    const [color, shape] = option.split("-");
    return (
      <Drawing
        key={option}
        html={shape ? shapeCookie(color, shape) : letterCookie(option)}
        style={{
          position: "absolute",
          left: f.x - OPTION.size / 2,
          top: f.y - OPTION.size / 2,
          width: OPTION.size,
          height: OPTION.size,
          scale: enter * f.scale,
          opacity: good ? 1 : 1 - 0.75 * revealed,
        }}
      />
    );
  });
};

/** Compte à rebours : la barre se vide pendant que l'enfant cherche. */
const Countdown: React.FC<{ readonly at: number }> = ({ at }) => {
  const left = 1 - (at - beats.count) / (beats.answer - beats.count);
  const seconds = Math.ceil((beats.answer - at) / 30);
  return at < beats.count || at >= beats.answer ? null : (
    <>
      <Line text={`${texts.think} ${seconds}`} y={1470} size={78} />
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 1556,
          width: 700,
          height: 34,
          borderRadius: 17,
          backgroundColor: "#F0D9B4",
        }}
      >
        <div
          style={{
            width: 34 + 666 * left,
            height: 34,
            borderRadius: 17,
            backgroundColor: "#E8557F",
          }}
        />
      </div>
    </>
  );
};

type Stage = { mood: Mood; hat: number; dance: number };

export const FeedMunchy: React.FC<{ readonly platform: Platform }> = ({
  platform,
}) => {
  const frame = useCurrentFrame();
  const index = Math.floor((frame - HOOK) / beats.length);
  const question = questions[index];
  const at = (frame - HOOK) % beats.length;

  // Lancers : la carte coupe l'action 3 images, au moment de la bouchée
  const tossed = frame - PAUSE - toss.start;
  const round = Math.floor(tossed / toss.every);
  const step = ((tossed % toss.every) + toss.every) % toss.every;
  const tossing = tossed >= 0 && frame < END;
  const card = tossing && Math.abs(step - toss.hit) <= toss.reveal;

  const stage = ((): Stage => {
    if (frame < HOOK) return { mood: "ask", hat: -1, dance: 0 };
    if (question) {
      const landed = question.fly + 14 + (question.id === "count" ? 8 : 0);
      const mood: Mood =
        at < question.fly
          ? "ask"
          : at < landed
            ? "open"
            : at < landed + CHEW - 8
              ? "chew"
              : "glad";
      return { mood, hat: -1, dance: 0 };
    }
    if (frame >= END) return { mood: "glad", hat: 0, dance: 1 };
    if (!tossing) return { mood: "ask", hat: -1, dance: 0 };
    return { mood: step < toss.hit ? "open" : "chew", hat: -1, dance: 0 };
  })();
  const beat = (frame / 15) * Math.PI;

  const scene =
    frame < HOOK
      ? { text: texts.hook, start: -20 }
      : question
        ? { text: question.text, start: HOOK + index * beats.length }
        : frame < END
          ? { text: texts.pause, start: PAUSE }
          : { text: texts.end, start: END };
  const pop = progress(frame, scene.start, 12, EASE_POP);
  const throwT = progress(step, 0, toss.hit, (t) => t);
  const thrown = flight(throwT, { x: round % 2 ? 180 : 900, y: 1300 });

  return (
    <AbsoluteFill>
      {card ? (
        <Card index={round % catches.length} platform={platform} />
      ) : (
        <AbsoluteFill
          style={{
            background:
              "repeating-linear-gradient(90deg,#ff9cb5 0 90px,#ff8fab 90px 180px)",
          }}
        >
          <Drawing
            html={monster(stage.mood, {
              hat: stage.hat,
              squash: 0.014 * Math.sin(beat),
              lift: stage.dance * 26 * Math.abs(Math.sin(beat / 2)),
              tilt: stage.dance * 5 * Math.sin(beat / 2),
              chew:
                stage.mood === "chew"
                  ? 0.62 + 0.38 * Math.cos(frame * 1.05)
                  : 1,
            })}
            style={{
              position: "absolute",
              left: 540 - MUNCHY.width / 2,
              top: TABLE - MUNCHY.height,
              ...MUNCHY,
              // Un peu plus petit à la fin : le chapeau tient sous la bulle
              scale: frame >= END ? 0.84 : 1,
              transformOrigin: "50% 100%",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: TABLE,
              width: "100%",
              bottom: 0,
              backgroundColor: "#fff3df",
              borderTop: "22px solid #FFFFFF",
              boxShadow: "0 -16px 0 #e8557f",
            }}
          />
          <Bubble text={scene.text} pop={pop} />

          {frame < HOOK ? (
            <>
              {[cookie, letterCookie("A"), shapeCookie("yellow", "star")].map(
                (html, i) => (
                  <Drawing
                    key={i}
                    html={html}
                    style={{
                      position: "absolute",
                      left: 540 + (i - 1) * OPTION.gap - 120,
                      top:
                        OPTION.y - 120 - 22 * Math.abs(Math.sin(beat / 2 + i)),
                      width: 240,
                      height: 240,
                    }}
                  />
                ),
              )}
              <Line text={texts.hookLine} y={1480} size={66} />
            </>
          ) : null}

          {question ? (
            <>
              <Options index={index} at={at} />
              <Countdown at={at} />
              {at >= question.voice ? (
                <Line
                  text={question.answer}
                  y={1470}
                  size={124}
                  pop={progress(at, question.voice, 10, EASE_POP)}
                />
              ) : null}
            </>
          ) : null}

          {frame >= PAUSE && frame < END ? (
            <>
              {tossing && step < toss.hit ? (
                <Drawing
                  html={letterCookie("?")}
                  style={{
                    position: "absolute",
                    left: thrown.x - 115,
                    top: thrown.y - 115,
                    width: 230,
                    height: 230,
                    scale: thrown.scale,
                    rotate: `${(1 - throwT) * (round % 2 ? -200 : 200)}deg`,
                  }}
                />
              ) : null}
              {texts.pauseLines.map((text, i) => (
                <Line key={text} text={text} y={1300 + i * 100} size={92} />
              ))}
            </>
          ) : null}

          {frame >= END ? (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 120,
                  top: 1220,
                  width: 840,
                  height: 170,
                  borderRadius: 60,
                  backgroundColor: INK,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  scale: progress(frame, END + 14, 14, EASE_POP),
                  ...zooText(88, "#FFFFFF"),
                }}
              >
                {outros[platform].play}
              </div>
              <Line
                text={outros[platform].link}
                y={1440}
                size={64}
                pop={progress(frame, END + 22, 12, EASE_POP)}
              />
            </>
          ) : null}
        </AbsoluteFill>
      )}
      <Audio
        src={staticFile("audio/feed-munchy.wav")}
        durationInFrames={totalFrames}
      />
    </AbsoluteFill>
  );
};
