import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { CUT_FRAMES, getActivePalette, VIDEO_HEIGHT, VIDEO_WIDTH } from './theme';

const STARS = Array.from({ length: 28 }, (_, i) => {
  const seed = (i + 1) * 9301 + 49297;
  const x = (seed * 37) % VIDEO_WIDTH;
  const y = (seed * 73) % VIDEO_HEIGHT;
  const size = 2 + (i % 4);
  const speed = 0.04 + (i % 5) * 0.015;
  const phase = i * 0.9;
  return { x, y, size, speed, phase };
});

export const MidnightBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { primary, secondary, bgTint } = getActivePalette(frame);

  // Subtle floating movement for ambient neon orbs
  const orb1X = 280 + Math.sin(frame * 0.018) * 90;
  const orb1Y = 520 + Math.cos(frame * 0.014) * 70;
  const orb2X = 760 + Math.cos(frame * 0.016) * 80;
  const orb2Y = 1220 + Math.sin(frame * 0.02) * 90;

  // Scrolling subtle perspective grid
  const gridOffset = (frame * 1.4) % 64;

  // Glitch flash intensity near scene cuts
  let cutFlash = 0;
  for (const cut of CUT_FRAMES) {
    const dist = Math.abs(frame - cut);
    if (dist < 7) {
      cutFlash = Math.max(cutFlash, interpolate(dist, [0, 7], [1, 0]));
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#070414', overflow: 'hidden' }}>
      {/* Base midnight gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 45% 32%, ${bgTint} 0%, #0a061c 56%, #05030e 100%)`,
        }}
      />

      {/* Ambient neon orbs */}
      <div
        style={{
          position: 'absolute',
          left: orb1X - 360,
          top: orb1Y - 360,
          width: 720,
          height: 720,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primary}38 0%, ${primary}12 40%, transparent 72%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: orb2X - 340,
          top: orb2Y - 340,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}33 0%, ${secondary}10 42%, transparent 72%)`,
        }}
      />

      {/* Midnight cyber grid */}
      <svg
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        style={{ position: 'absolute', inset: 0, opacity: 0.16 }}
      >
        <defs>
          <pattern
            id="midnightGrid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(0, ${gridOffset})`}
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke={primary}
              strokeWidth="1"
              strokeOpacity="0.55"
            />
          </pattern>
          <radialGradient id="gridFade" cx="46%" cy="44%" r="54%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="75%" stopColor="white" stopOpacity="0.35" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="gridMask">
            <rect width={VIDEO_WIDTH} height={VIDEO_HEIGHT} fill="url(#gridFade)" />
          </mask>
        </defs>
        <rect
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
          fill="url(#midnightGrid)"
          mask="url(#gridMask)"
        />
      </svg>

      {/* Halftone accent corners (purely decorative) */}
      <svg
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        style={{ position: 'absolute', inset: 0, opacity: 0.22 }}
      >
        <defs>
          <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill={secondary} />
          </pattern>
        </defs>
        <rect x="0" y="0" width="260" height="220" fill="url(#dots)" opacity="0.45" />
        <rect x="780" y="1580" width="300" height="340" fill="url(#dots)" opacity="0.45" />
      </svg>

      {/* Floating neon sparkles / midnight motes */}
      <svg width={VIDEO_WIDTH} height={VIDEO_HEIGHT} style={{ position: 'absolute', inset: 0 }}>
        {STARS.map((s, idx) => {
          const yPos = (s.y - frame * (0.45 + (idx % 3) * 0.25) + VIDEO_HEIGHT * 4) % VIDEO_HEIGHT;
          const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
          const color = idx % 2 === 0 ? primary : secondary;
          return (
            <g key={idx} opacity={twinkle * 0.75}>
              <circle cx={s.x} cy={yPos} r={s.size} fill={color} />
              {idx % 4 === 0 && (
                <path
                  d={`M ${s.x - 8} ${yPos} L ${s.x + 8} ${yPos} M ${s.x} ${yPos - 8} L ${s.x} ${yPos + 8}`}
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  strokeOpacity={twinkle * 0.8}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Subtle CRT scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)',
          pointerEvents: 'none',
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 47% 46%, transparent 48%, rgba(4, 2, 12, 0.78) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Scene-cut chromatic scan flash */}
      {cutFlash > 0.01 && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(180deg, transparent 0%, ${primary}44 45%, ${secondary}55 55%, transparent 100%)`,
              opacity: cutFlash * 0.75,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${35 + (frame % 7) * 5}%`,
              height: 6,
              backgroundColor: '#ffffff',
              boxShadow: `0 0 24px ${primary}, 0 0 48px ${secondary}`,
              opacity: cutFlash,
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
