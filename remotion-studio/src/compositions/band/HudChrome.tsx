import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  FONT_KR,
  FONT_MONO,
  getActiveInstrumentIndex,
  getActivePalette,
  INSTRUMENTS,
  OUTRO_START,
  SAFE_AREA,
  VIDEO_FPS,
} from './theme';

function formatTimecode(frame: number): string {
  const totalSec = Math.floor(frame / VIDEO_FPS);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const remFrames = frame % VIDEO_FPS;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}:${pad(remFrames)}`;
}

export const HudChrome: React.FC = () => {
  const frame = useCurrentFrame();
  const activeIdx = getActiveInstrumentIndex(frame);
  const { primary, secondary } = getActivePalette(frame);

  const hudOpacity = interpolate(frame, [6, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const recBlink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25;

  const headerTag =
    activeIdx >= 0
      ? INSTRUMENTS[activeIdx].bpmLabel
      : frame < 90
        ? 'SIDE A // TUNING'
        : 'ALL CHANNELS // SYNC';

  // Reactive equalizer bars (28 bars across safe width)
  const barCount = 28;
  const bars = Array.from({ length: barCount }, (_, i) => {
    const norm = i / (barCount - 1);
    const centerWeight = 1 - Math.abs(norm - 0.5) * 1.1;

    let h = 0.2;
    if (activeIdx === 0) {
      // Electric Guitar: jagged overdrive spikes
      const wave =
        Math.abs(Math.sin(frame * 0.34 + i * 0.55)) * 0.6 +
        Math.abs(Math.cos(frame * 0.52 - i * 0.9)) * 0.4;
      h = 0.14 + wave * centerWeight * 0.86;
    } else if (activeIdx === 1) {
      // Drums: 128 BPM kick punch on every ~14 frames
      const beatPhase = (frame % 14) / 14;
      const kick = Math.exp(-beatPhase * 5.2);
      const hihat = Math.abs(Math.sin(frame * 0.7 + i * 1.3)) * 0.28;
      const lowBoost = i < 10 ? 1.0 : i > 19 ? 0.55 : 0.75;
      h = 0.12 + (kick * 0.82 * lowBoost + hihat * (1 - kick * 0.4));
    } else if (activeIdx === 2) {
      // Keyboard: smooth flowing harmonic waves
      const chord =
        0.5 +
        0.5 * Math.sin(frame * 0.15 + i * 0.28) * Math.cos(frame * 0.08 - i * 0.12);
      h = 0.16 + chord * centerWeight * 0.78;
    } else if (activeIdx === 3) {
      // Vocal: expressive voice envelope centered around mid frequencies
      const breath = 0.5 + 0.5 * Math.sin(frame * 0.18);
      const formant = Math.abs(Math.sin(frame * 0.28 + i * 0.42));
      h = 0.14 + (0.35 * breath + 0.65 * formant) * Math.pow(centerWeight, 1.3) * 0.86;
    } else if (frame >= OUTRO_START) {
      // Outro: 4-channel full harmony
      const harmony =
        0.5 + 0.5 * Math.sin(frame * 0.22 + i * 0.35) * Math.cos(frame * 0.12 + i * 0.15);
      h = 0.22 + harmony * 0.72;
    } else {
      // Intro: tuning pulse rising
      const rise = interpolate(frame, [0, 75], [0.1, 0.75], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      h = 0.1 + Math.abs(Math.sin(frame * 0.25 + i * 0.45)) * rise * centerWeight;
    }
    return Math.min(1, Math.max(0.1, h));
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_AREA.left,
        top: SAFE_AREA.top,
        width: SAFE_AREA.width,
        height: SAFE_AREA.height,
        opacity: hudOpacity,
        pointerEvents: 'none',
      }}
    >
      {/* TOP HUD BAR (y: 12..68 within safe area -> absolute y: 192..248) */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 0,
          right: 0,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${primary}44`,
          paddingBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 4,
              border: `1.5px solid ${primary}`,
              backgroundColor: `${primary}1c`,
              color: primary,
              fontFamily: FONT_MONO,
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: '0.1em',
              boxShadow: `0 0 12px ${primary}44`,
            }}
          >
            {headerTag}
          </div>
          <span
            style={{
              fontFamily: FONT_KR,
              fontSize: 18,
              color: '#cbd5e1',
              letterSpacing: '0.08em',
              opacity: 0.85,
            }}
          >
            MIDNIGHT BAND
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: '#ff2e63',
                boxShadow: '0 0 10px #ff2e63',
                opacity: recBlink,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                color: '#f8fafc',
                letterSpacing: '0.12em',
              }}
            >
              REC
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              color: secondary,
              letterSpacing: '0.08em',
              textShadow: `0 0 10px ${secondary}88`,
            }}
          >
            {formatTimecode(frame)}
          </span>
        </div>
      </div>

      {/* BOTTOM RHYTHM SPECTRUM + 4-STEP PROGRESS (absolute y: 1405..1540) */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Neon Equalizer Bar */}
        <div
          style={{
            height: 54,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 8,
            padding: '0 4px',
          }}
        >
          {bars.map((val, i) => {
            const barColor =
              frame >= OUTRO_START
                ? INSTRUMENTS[i % 4].primary
                : i % 2 === 0
                  ? primary
                  : secondary;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${Math.round(val * 100)}%`,
                  borderRadius: '3px 3px 1px 1px',
                  background: `linear-gradient(180deg, #ffffff 0%, ${barColor} 35%, ${barColor}33 100%)`,
                  boxShadow: `0 0 10px ${barColor}77`,
                }}
              />
            );
          })}
        </div>

        {/* 4-Step Instrument Progress Indicator */}
        <div
          style={{
            display: 'flex',
            gap: 14,
            alignItems: 'center',
          }}
        >
          {INSTRUMENTS.map((inst, idx) => {
            const isActive = idx === activeIdx;
            const isPassed =
              frame >= inst.startFrame + inst.durationFrames || frame >= OUTRO_START;
            const fillPct = isActive
              ? interpolate(
                  frame,
                  [inst.startFrame, inst.startFrame + inst.durationFrames],
                  [0, 100],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                )
              : isPassed
                ? 100
                : 0;

            return (
              <div
                key={inst.id}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: isActive ? 700 : 500,
                    letterSpacing: '0.1em',
                    color: isActive
                      ? inst.primary
                      : isPassed
                        ? '#e2e8f0'
                        : 'rgba(148, 163, 184, 0.5)',
                    textShadow: isActive ? `0 0 12px ${inst.primary}` : 'none',
                  }}
                >
                  <span>{inst.indexLabel}</span>
                  <span>{inst.shortLabel}</span>
                </div>
                <div
                  style={{
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: 'rgba(148, 163, 184, 0.2)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${fillPct}%`,
                      height: '100%',
                      borderRadius: 3,
                      background: `linear-gradient(90deg, ${inst.primary}, ${inst.secondary})`,
                      boxShadow: `0 0 10px ${inst.primary}`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
