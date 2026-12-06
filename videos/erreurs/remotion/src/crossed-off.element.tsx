// Adapted from Remotion Element "Crossed Off" (remotion.dev/elements/text/crossed-off)
// Changes: Arabic RTL text prop, local Cairo font, configurable start time.
import {CrossedOff} from '@remotion/rough-notation';
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const CrossedOffText: React.FC<{
	readonly text: string;
	readonly at: number; // seconds (absolute)
	readonly offset: number; // sequence start in seconds
	readonly fontSize?: number;
	readonly color?: string;
}> = ({text, at, offset, fontSize = 84, color = 'white'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps + offset;
	return (
		<div dir="rtl" lang="ar" style={{fontFamily: 'Cairo', fontWeight: 900, fontSize, lineHeight: 1.25, color, textAlign: 'center'}}>
			<CrossedOff
				progress={interpolate(t, [at, at + 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
				color="#ff4d5e"
				strokeWidth={10}
				iterations={2}
				roughness={2}
			>
				{text}
			</CrossedOff>
		</div>
	);
};
