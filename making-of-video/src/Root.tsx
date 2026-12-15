import React from 'react';
import { Composition } from 'remotion';
import { Video, FPS, TOTAL } from './Video';
export const RemotionRoot: React.FC = () => (
  <Composition id="MakingOf" component={Video} durationInFrames={Math.ceil(TOTAL * FPS)} fps={FPS} width={1080} height={1920} />
);
