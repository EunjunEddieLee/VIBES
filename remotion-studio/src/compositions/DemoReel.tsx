import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SafeZoneOverlay } from '../shared/SafeZoneOverlay';

export const DemoReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const subtitleOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(160deg, #0b0f19 0%, #172554 100%)',
        color: '#f8fafc',
        fontFamily: '"Noto Sans CJK KR", sans-serif',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '180px 140px 360px 60px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          transform: `scale(${pop})`,
        }}
      >
        Reels Lab
      </div>
      <div
        style={{
          marginTop: 28,
          fontSize: 38,
          color: '#cbd5e1',
          opacity: subtitleOpacity,
        }}
      >
        Codespaces 9:16 테스트
      </div>
      <SafeZoneOverlay visible={false} />
    </AbsoluteFill>
  );
};
