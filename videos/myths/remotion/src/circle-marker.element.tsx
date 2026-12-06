// Adapted from Remotion Element "Circle Marker" (remotion.dev/elements/text/circle-marker)
// Changes: plain SVG loop instead of rough-notation (its async size measurement dropped the circle in some frames), Arabic RTL text props, local Cairo font, configurable start time and colors.
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const CircleMarker: React.FC<{
	readonly before?: string;
	readonly circled: string;
	readonly after?: string;
	readonly at: number;
	readonly offset: number;
	readonly fontSize?: number;
	readonly color?: string;
	readonly markerColor?: string;
}> = ({before = '', circled, after = '', at, offset, fontSize = 64, color = 'white', markerColor = '#3ddc84'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps + offset;
	const ease = Easing.bezier(0.42, 0, 0.58, 1);
	const p = interpolate(t, [at, at + 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	const p2 = interpolate(t, [at + 0.5, at + 1.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	return (
		<div dir="rtl" lang="ar" style={{fontFamily: 'Cairo', fontWeight: 900, fontSize, lineHeight: 1.35, color, textAlign: 'center'}}>
			{before ? <span>{before} </span> : null}
			<span style={{position: 'relative', display: 'inline-block', padding: '0 14px'}}>
				{circled}
				<svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', left: -10, top: -6, width: 'calc(100% + 20px)', height: 'calc(100% + 12px)', overflow: 'visible'}}>
					{/* hand-drawn look: two slightly different loops, drawn with pathLength */}
					<path d="M 62 6 C 92 6, 99 30, 98 52 C 97 80, 72 96, 46 95 C 18 94, 2 76, 3 50 C 4 22, 26 4, 58 5 C 70 6, 80 10, 86 16" fill="none" stroke={markerColor} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
					<path d="M 55 9 C 88 9, 96 34, 95 54 C 93 82, 66 92, 44 92 C 16 91, 5 72, 7 48 C 9 24, 30 8, 60 9" fill="none" stroke={markerColor} strokeWidth={4} strokeLinecap="round" opacity={0.7} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />
				</svg>
			</span>
			{after ? <span> {after}</span> : null}
		</div>
	);
};
