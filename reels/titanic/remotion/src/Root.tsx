import React from 'react';
import {Composition} from 'remotion';
import {Titanic, TOTAL_FRAMES} from './Titanic';

export const Root: React.FC = () => (
  <>
    <Composition id="Titanic" component={Titanic} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    {/* 4K master: npx remotion render Titanic out/titanic-4k.mp4 --scale=2 */}
  </>
);
