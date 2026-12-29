import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { SafeZoneOverlay } from '../shared/SafeZoneOverlay';

export const ThreeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0f19' }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} />
        <mesh rotation={[frame * 0.025, frame * 0.04, 0]}>
          <boxGeometry args={[1.6, 1.6, 1.6]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.35} metalness={0.2} />
        </mesh>
      </ThreeCanvas>
      <SafeZoneOverlay visible={false} />
    </AbsoluteFill>
  );
};
