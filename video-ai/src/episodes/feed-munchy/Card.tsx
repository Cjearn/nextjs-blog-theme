import React from "react";
import { AbsoluteFill } from "remotion";
import { fit, zooText } from "../sleepy-zoo/style";
import { catches, outros, texts, type Platform } from "./config";
import { letterCookie } from "./draw";

/** Lettre attrapée : l'image obtenue en mettant pause au bon moment. */
export const Card: React.FC<{
  readonly index: number;
  readonly platform: Platform;
}> = ({ index, platform }) => {
  const { letter, word, picture, color } = catches[index];
  return (
    <AbsoluteFill
      style={{ backgroundColor: color, alignItems: "center", paddingTop: 170 }}
    >
      <div style={zooText(fit(texts.caught, 130), "#FFFFFF")}>
        {texts.caught}
      </div>
      <div
        style={{ width: 620, height: 620, marginTop: 20 }}
        dangerouslySetInnerHTML={{ __html: letterCookie(letter) }}
      />
      <div
        style={{
          marginTop: 50,
          padding: "20px 60px 10px",
          borderRadius: 60,
          backgroundColor: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          gap: 34,
        }}
      >
        <span style={{ fontSize: 150, lineHeight: 1.1 }}>{picture}</span>
        <span style={zooText(150, "#3a1238")}>{word}</span>
      </div>
      <div style={{ ...zooText(56, "#FFFFFF", 700), marginTop: 56 }}>
        {texts.find} {letter}
      </div>
      <div style={{ ...zooText(46, "#FFFFFF", 700), marginTop: 26 }}>
        {outros[platform].handle}
      </div>
    </AbsoluteFill>
  );
};
