import React from 'react';
import { Composition } from 'remotion';
import { ProjectProgress } from './ProjectProgress';
import type { ProjectProgressProps } from './types';
import { DURATION_S, FPS } from './engine/timing';
import defaultData from './data/project-week-24.json';

const defaultProps: ProjectProgressProps = { data: defaultData };

export const RemotionRoot: React.FC = () => (
  <>
    {/* Version principale 16:9 */}
    <Composition
      id="ProjectProgress"
      component={ProjectProgress}
      durationInFrames={DURATION_S * FPS}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={defaultProps}
    />
    {/* Version verticale 9:16 — mêmes données, mise en page adaptée */}
    <Composition
      id="ProjectProgressVertical"
      component={ProjectProgress}
      durationInFrames={DURATION_S * FPS}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  </>
);
