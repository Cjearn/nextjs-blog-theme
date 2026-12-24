import React, { useId } from "react";

/** Ballon classique : un pentagone au centre, cinq au bord, coutures. */
export const Ball: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly rotation?: number;
}> = ({ x, y, r, rotation = 0 }) => {
  const id = useId();
  const point = (radius: number, degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${(radius * Math.cos(angle)).toFixed(1)},${(radius * Math.sin(angle)).toFixed(1)}`;
  };
  const five = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${r / 100})`}>
      <clipPath id={id}>
        <circle r={100} />
      </clipPath>
      <circle r={100} fill="#FFFFFF" />
      <g clipPath={`url(#${id})`} stroke="#14112B" strokeWidth={7}>
        <polygon
          points={five.map((a) => point(36, a)).join(" ")}
          fill="#14112B"
        />
        {five.map((a) => (
          <g key={a}>
            <polyline points={`${point(36, a)} ${point(70, a)}`} fill="none" />
            <polygon
              points={`${point(70, a)} ${point(82, a + 24)} ${point(112, a + 16)} ${point(112, a - 16)} ${point(82, a - 24)}`}
              fill="#14112B"
            />
            <polyline
              points={`${point(82, a + 24)} ${point(82, a + 48)}`}
              fill="none"
            />
          </g>
        ))}
      </g>
      <circle r={100} fill="none" stroke="#14112B" strokeWidth={8} />
    </g>
  );
};
