import React from 'react';
import {Composition} from 'remotion';
import {Titanic, TOTAL_FRAMES} from './Titanic';
import {TitanicAnim} from './Titanic3';

export const Root: React.FC = () => (
  <>
    <Composition id="Titanic" component={Titanic} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    {/* V3: animated cut-outs, trackers, counters (style of the 2nd reference reel) */}
    <Composition id="TitanicAnim" component={TitanicAnim} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    {/* 4K master: npx remotion render TitanicAnim out/titanic-anim-4k.mp4 --scale=2 */}
  </>
);
