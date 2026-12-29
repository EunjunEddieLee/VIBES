import React from 'react';
import { AbsoluteFill } from 'remotion';

interface SafeZoneOverlayProps {
  visible?: boolean;
}

// 1080x1920 기준 릴스 UI 회피 영역: 상단 180px, 하단 360px, 우측 140px
export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({ visible = false }) => {
  if (!visible) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 180,
          backgroundColor: 'rgba(239, 68, 68, 0.25)',
          borderBottom: '2px dashed #ef4444',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 360,
          backgroundColor: 'rgba(239, 68, 68, 0.25)',
          borderTop: '2px dashed #ef4444',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 180,
          bottom: 360,
          right: 0,
          width: 140,
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          borderLeft: '2px dashed #ef4444',
        }}
      />
    </AbsoluteFill>
  );
};
