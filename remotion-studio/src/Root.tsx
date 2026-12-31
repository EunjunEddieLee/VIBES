import React from 'react';
import { Composition } from 'remotion';
import { DemoReel } from './compositions/DemoReel';
import { ThreeDemo } from './compositions/ThreeDemo';
import { BandInstrumentsReel } from './compositions/band/BandInstrumentsReel';
import { TOTAL_FRAMES, VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from './compositions/band/theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DemoReel"
        component={DemoReel}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ThreeDemo"
        component={ThreeDemo}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BandInstrumentsReel"
        component={BandInstrumentsReel}
        durationInFrames={TOTAL_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{ showSafeZone: false }}
      />
    </>
  );
};
