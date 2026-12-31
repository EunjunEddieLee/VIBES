import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SafeZoneOverlay } from '../../shared/SafeZoneOverlay';
import { HudChrome } from './HudChrome';
import {
  DrumsVisual,
  ElectricGuitarVisual,
  KeyboardVisual,
  MiniInstrumentIcon,
  VocalVisual,
} from './InstrumentVisuals';
import { MidnightBackdrop } from './MidnightBackdrop';
import {
  FONT_KR,
  FONT_MONO,
  INSTRUMENTS,
  InstrumentSpec,
  INTRO_DURATION,
  INTRO_START,
  OUTRO_DURATION,
  OUTRO_START,
  SAFE_AREA,
} from './theme';

export type BandInstrumentsReelProps = {
  showSafeZone?: boolean;
};

/* ============================================================================
 * INTRO SCENE (00:00 - 00:03 | f0 - f89)
 * ============================================================================ */
const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // CRT horizontal scan-in line expansion
  const crtWidth = interpolate(frame, [0, 14], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const crtHeight = interpolate(frame, [10, 26], [3, 680], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const subOpacity = interpolate(frame, [26, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [76, 89], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_AREA.left,
        top: SAFE_AREA.top + 80,
        width: SAFE_AREA.width,
        height: SAFE_AREA.height - 240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: exitOpacity,
      }}
    >
      {/* Glowing CRT Frame Container */}
      <div
        style={{
          width: `${crtWidth}%`,
          maxWidth: 820,
          height: crtHeight,
          borderRadius: 24,
          border: '2px solid rgba(168, 85, 247, 0.55)',
          background:
            'linear-gradient(155deg, rgba(24, 12, 54, 0.72) 0%, rgba(10, 6, 28, 0.85) 100%)',
          boxShadow:
            '0 0 42px rgba(168, 85, 247, 0.25), inset 0 0 36px rgba(0, 245, 255, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '44px 36px',
          overflow: 'hidden',
          gap: 32,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            letterSpacing: '0.28em',
            color: '#00f5ff',
            textShadow: '0 0 14px rgba(0, 245, 255, 0.8)',
            opacity: subOpacity,
          }}
        >
          MIDNIGHT SESSION // 04 PARTS
        </div>

        {/* Main Hero Title with RGB Chromatic Neon Glow */}
        <div
          style={{
            textAlign: 'center',
            transform: `scale(${0.86 + 0.14 * titlePop})`,
            opacity: titlePop,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 82,
              fontWeight: 900,
              letterSpacing: '0.06em',
              color: '#ffffff',
              lineHeight: 1.05,
              textShadow:
                '-4px 0 0 rgba(255, 46, 147, 0.75), 4px 0 0 rgba(0, 245, 255, 0.75), 0 0 28px rgba(168, 85, 247, 0.85)',
            }}
          >
            BAND SOUND
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_KR,
              fontSize: 40,
              fontWeight: 700,
              color: '#f8fafc',
              letterSpacing: '-0.02em',
              opacity: subOpacity,
              textShadow: '0 0 18px rgba(192, 132, 252, 0.6)',
            }}
          >
            밴드를 이루는 4가지 소리
          </div>
        </div>

        {/* 4 Signature Color Dots / Mini Icons lighting up in rhythm */}
        <div
          style={{
            display: 'flex',
            gap: 28,
            marginTop: 14,
          }}
        >
          {INSTRUMENTS.map((inst, idx) => {
            const dotStart = 24 + idx * 7;
            const dotScale = spring({
              frame: Math.max(0, frame - dotStart),
              fps,
              config: { damping: 12, stiffness: 150 },
            });
            return (
              <div
                key={inst.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  transform: `scale(${dotScale})`,
                  opacity: dotScale,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 18,
                    border: `2px solid ${inst.primary}`,
                    backgroundColor: `${inst.primary}1a`,
                    boxShadow: `0 0 20px ${inst.primary}55`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MiniInstrumentIcon id={inst.id} color={inst.primary} size={48} />
                </div>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    fontWeight: 700,
                    color: inst.primary,
                    letterSpacing: '0.1em',
                  }}
                >
                  {inst.indexLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * INSTRUMENT SHOWCASE SCENE (6 seconds = 180 frames each)
 * ============================================================================ */
const InstrumentScene: React.FC<{ spec: InstrumentSpec }> = ({ spec }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 115 },
  });

  const titleEnter = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const sloganOpacity = interpolate(localFrame, [22, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sloganY = interpolate(localFrame, [22, 42], [22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Exit glitch / fade out in final 12 frames (f168..f179)
  const exitOpacity = interpolate(localFrame, [166, 179], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitShiftX =
    localFrame > 168 ? Math.sin(localFrame * 2.5) * interpolate(localFrame, [168, 179], [0, 18]) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_AREA.left,
        top: SAFE_AREA.top,
        width: SAFE_AREA.width,
        height: SAFE_AREA.height,
        opacity: exitOpacity,
        transform: `translateX(${exitShiftX}px)`,
      }}
    >
      {/* Visual Stage Box (y: 92..712 inside safe area -> absolute y: 272..892) */}
      <div
        style={{
          position: 'absolute',
          top: 92,
          left: 0,
          width: SAFE_AREA.width,
          height: 620,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: enter,
        }}
      >
        {spec.id === 'guitar' && <ElectricGuitarVisual localFrame={localFrame} spec={spec} />}
        {spec.id === 'drums' && <DrumsVisual localFrame={localFrame} spec={spec} />}
        {spec.id === 'keyboard' && <KeyboardVisual localFrame={localFrame} spec={spec} />}
        {spec.id === 'vocal' && <VocalVisual localFrame={localFrame} spec={spec} />}
      </div>

      {/* Typography Zone (y: 745..1140 inside safe area -> absolute y: 925..1320) */}
      <div
        style={{
          position: 'absolute',
          top: 752,
          left: 0,
          width: SAFE_AREA.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 18,
        }}
      >
        {/* Index Pill + English Sub-label */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            transform: `translateY(${(1 - titleEnter) * 20}px)`,
            opacity: titleEnter,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 800,
              color: '#070414',
              backgroundColor: spec.primary,
              padding: '4px 14px',
              borderRadius: 6,
              letterSpacing: '0.08em',
              boxShadow: `0 0 18px ${spec.primary}`,
            }}
          >
            {spec.indexLabel} / 04
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 26,
              fontWeight: 700,
              color: spec.secondary,
              letterSpacing: '0.2em',
              textShadow: `0 0 14px ${spec.secondary}88`,
            }}
          >
            {spec.englishName}
          </span>
        </div>

        {/* Main Korean Instrument Title */}
        <div
          style={{
            fontFamily: FONT_KR,
            fontSize: 108,
            fontWeight: 900,
            color: '#ffffff',
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            transform: `translateY(${(1 - titleEnter) * 28}px)`,
            opacity: titleEnter,
            textShadow: `-4px 0 0 ${spec.primary}cc, 4px 0 0 ${spec.secondary}aa, 0 0 32px ${spec.glow}`,
          }}
        >
          {spec.koreanName}
        </div>

        {/* Neon Divider Accent */}
        <div
          style={{
            width: interpolate(localFrame, [16, 44], [0, 320], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            height: 4,
            borderRadius: 2,
            background: `linear-gradient(90deg, ${spec.primary}, ${spec.secondary}, transparent)`,
            boxShadow: `0 0 14px ${spec.primary}`,
          }}
        />

        {/* Minimal Poetic Slogan */}
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_KR,
            fontSize: 38,
            fontWeight: 500,
            color: '#f1f5f9',
            letterSpacing: '-0.01em',
            lineHeight: 1.35,
            opacity: sloganOpacity,
            transform: `translateY(${sloganY}px)`,
            textShadow: `0 0 16px ${spec.primary}55`,
          }}
        >
          {spec.slogan}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * OUTRO SCENE (00:27 - 00:30 | f810 - f899)
 * ============================================================================ */
const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const ctaOpacity = interpolate(frame, [26, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle fade hold on final 8 frames
  const endFade = interpolate(frame, [80, 89], [1, 0.88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 4-channel combined neon harmony wave SVG
  const makeHarmonyPath = (phaseOffset: number, amp: number, freq: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      const x = t * 820;
      const env = Math.sin(t * Math.PI);
      const y = 70 + Math.sin(t * Math.PI * 2 * freq + frame * 0.2 + phaseOffset) * amp * env;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_AREA.left,
        top: SAFE_AREA.top + 88,
        width: SAFE_AREA.width,
        height: SAFE_AREA.height - 260,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
        opacity: endFade,
      }}
    >
      {/* 2x2 Neon Instrument Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          width: '100%',
        }}
      >
        {INSTRUMENTS.map((inst, idx) => {
          const cardPop = spring({
            frame: Math.max(0, frame - idx * 5),
            fps,
            config: { damping: 13, stiffness: 135 },
          });
          return (
            <div
              key={inst.id}
              style={{
                borderRadius: 20,
                border: `2px solid ${inst.primary}`,
                background: `linear-gradient(145deg, ${inst.bgTint}cc 0%, rgba(10, 6, 26, 0.88) 100%)`,
                boxShadow: `0 0 26px ${inst.primary}44, inset 0 0 20px ${inst.secondary}22`,
                padding: '28px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                transform: `scale(${0.82 + 0.18 * cardPop})`,
                opacity: cardPop,
              }}
            >
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 16,
                  backgroundColor: `${inst.primary}1a`,
                  border: `1.5px solid ${inst.primary}88`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <MiniInstrumentIcon id={inst.id} color={inst.primary} size={52} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 700,
                    color: inst.primary,
                    letterSpacing: '0.12em',
                  }}
                >
                  {inst.indexLabel} · {inst.shortLabel}
                </span>
                <span
                  style={{
                    fontFamily: FONT_KR,
                    fontSize: 34,
                    fontWeight: 800,
                    color: '#ffffff',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {inst.koreanName}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-Channel Combined Neon Harmony Wave */}
      <svg width="100%" height="140" viewBox="0 0 820 140" style={{ overflow: 'visible' }}>
        {INSTRUMENTS.map((inst, idx) => (
          <path
            key={inst.id}
            d={makeHarmonyPath(idx * 1.4, 42 - idx * 5, 2.2 + idx * 0.6)}
            fill="none"
            stroke={inst.primary}
            strokeWidth={idx === 0 ? 3.5 : 2.5}
            strokeOpacity="0.9"
          />
        ))}
      </svg>

      {/* Closing Copy */}
      <div
        style={{
          textAlign: 'center',
          transform: `translateY(${(1 - headerEnter) * 24}px)`,
          opacity: headerEnter,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 44,
            fontWeight: 900,
            color: '#ffffff',
            letterSpacing: '0.08em',
            textShadow:
              '-3px 0 0 rgba(255, 46, 147, 0.8), 3px 0 0 rgba(0, 245, 255, 0.8), 0 0 24px rgba(168, 85, 247, 0.75)',
          }}
        >
          FOUR SOUNDS, ONE BAND
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_KR,
            fontSize: 36,
            fontWeight: 600,
            color: '#d9ff3f',
            opacity: ctaOpacity,
            textShadow: '0 0 18px rgba(217, 255, 63, 0.55)',
          }}
        >
          당신이 가장 좋아하는 파트는?
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * ROOT COMPOSITION
 * ============================================================================ */
export const BandInstrumentsReel: React.FC<BandInstrumentsReelProps> = ({
  showSafeZone = false,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#070414', fontFamily: FONT_KR }}>
      <MidnightBackdrop />

      <Sequence from={INTRO_START} durationInFrames={INTRO_DURATION}>
        <IntroScene />
      </Sequence>

      {INSTRUMENTS.map((spec) => (
        <Sequence key={spec.id} from={spec.startFrame} durationInFrames={spec.durationFrames}>
          <InstrumentScene spec={spec} />
        </Sequence>
      ))}

      <Sequence from={OUTRO_START} durationInFrames={OUTRO_DURATION}>
        <OutroScene />
      </Sequence>

      <HudChrome />
      <SafeZoneOverlay visible={showSafeZone} />
    </AbsoluteFill>
  );
};
