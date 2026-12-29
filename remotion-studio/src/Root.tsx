import React from 'react';
import { Composition } from 'remotion';
import { DemoReel } from './compositions/DemoReel';
import { ThreeDemo } from './compositions/ThreeDemo';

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
    </>
  );
};
