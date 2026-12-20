import React from 'react';
import {Composition} from 'remotion';
import {MonaLisa, ML_FRAMES} from './MonaLisa';

// Template: duplicate MonaLisa.tsx for a new subject (SHOTS = beats + words + body)
export const Root: React.FC = () => (
  <Composition id="MonaLisa" component={MonaLisa} durationInFrames={ML_FRAMES} fps={30} width={1080} height={1920} />
);
