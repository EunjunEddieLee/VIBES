import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { InstrumentSpec } from './theme';

interface VisualProps {
  localFrame: number;
  spec: InstrumentSpec;
}

/**
 * Helper to build a smooth SVG wave path
 */
function buildWavePath(
  width: number,
  centerY: number,
  amplitude: number,
  freq: number,
  phase: number,
  samples = 72,
  distortion = 0,
): string {
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = t * width;
    const env = Math.sin(t * Math.PI); // fade cleanly at left/right edges
    let s = Math.sin(t * Math.PI * 2 * freq + phase);
    if (distortion > 0) {
      // Soft clipping overdrive wave + upper harmonic grit
      s = Math.tanh(s * (1 + distortion * 2.2)) + 0.25 * Math.sin(t * Math.PI * 2 * freq * 3 - phase * 1.4);
    }
    const y = centerY + s * amplitude * env;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/* ============================================================================
 * 01. ELECTRIC GUITAR — Path draw-in, 6 vibrating strings, overdrive wave, sparks
 * ============================================================================ */
export const ElectricGuitarVisual: React.FC<VisualProps> = ({ localFrame, spec }) => {
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const drawProgress = interpolate(localFrame, [0, 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bodyFloat = Math.sin(localFrame * 0.06) * 8;
  const bodyTilt = -24 + Math.sin(localFrame * 0.045) * 2.2;

  // Overdrive oscilloscope paths behind the guitar
  const wave1 = buildWavePath(840, 310, 82, 3.2, localFrame * 0.26, 84, 0.9);
  const wave2 = buildWavePath(840, 310, 56, 5.1, -localFrame * 0.32 + 1.2, 84, 0.65);

  // Guitar body double-cutaway offset path (centered around local guitar coords 0..560)
  const guitarBodyPath =
    'M 135 205 C 95 205, 65 245, 72 295 C 78 345, 110 388, 165 398 C 218 408, 255 375, 285 352 C 308 334, 338 340, 345 322 C 352 304, 326 286, 336 270 C 346 254, 354 226, 328 214 C 302 202, 275 234, 245 224 C 210 212, 175 205, 135 205 Z';
  const pickguardPath =
    'M 185 236 C 218 232, 252 246, 272 268 C 292 288, 285 335, 245 355 C 215 370, 176 364, 162 342 C 150 322, 155 240, 185 236 Z';

  const bodyLen = 1100;

  // 6 vibrating strings from bridge (x=152) to nut/headstock (x=555)
  const stringYs = [274, 282, 290, 298, 306, 314];

  // Pick spark particles triggered on a rhythmic pluck cycle (every 24 frames)
  const pluckCycle = localFrame % 24;
  const sparkOpacity = interpolate(pluckCycle, [0, 3, 18], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sparkDist = interpolate(pluckCycle, [0, 18], [6, 78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg width="100%" height="620" viewBox="0 0 870 620" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="guitarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={spec.primary} />
          <stop offset="100%" stopColor={spec.secondary} />
        </linearGradient>
        <radialGradient id="guitarHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={spec.primary} stopOpacity="0.34" />
          <stop offset="55%" stopColor={spec.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo glow */}
      <ellipse cx="435" cy="310" rx="330" ry="210" fill="url(#guitarHalo)" />

      {/* Overdrive oscilloscope waves behind */}
      <g transform="translate(15, 0)" opacity={0.85 * enter}>
        <path
          d={wave1}
          fill="none"
          stroke={spec.primary}
          strokeWidth="8"
          strokeOpacity="0.2"
          strokeLinecap="round"
        />
        <path
          d={wave1}
          fill="none"
          stroke={spec.primary}
          strokeWidth="2.8"
          strokeOpacity="0.85"
          strokeLinecap="round"
        />
        <path
          d={wave2}
          fill="none"
          stroke={spec.secondary}
          strokeWidth="2"
          strokeOpacity="0.7"
          strokeDasharray="10 6"
        />
      </g>

      {/* Main tilted electric guitar */}
      <g
        transform={`translate(435, ${310 + bodyFloat}) scale(${0.86 + 0.16 * enter}) rotate(${bodyTilt}) translate(-350, -295)`}
      >
        {/* Chromatic aberration ghost outline */}
        <g transform="translate(-5, 4)" opacity={0.42 * drawProgress}>
          <path d={guitarBodyPath} fill="none" stroke="#00f5ff" strokeWidth="4" />
          <rect x="310" y="270" width="248" height="48" rx="4" fill="none" stroke="#00f5ff" strokeWidth="3" />
        </g>

        {/* Body translucent dark glass fill */}
        <path
          d={guitarBodyPath}
          fill="#140724"
          fillOpacity={0.85 * drawProgress}
          stroke={spec.primary}
          strokeWidth="12"
          strokeOpacity={0.22 * drawProgress}
          strokeLinejoin="round"
        />
        {/* Crisp neon outline draw-in */}
        <path
          d={guitarBodyPath}
          fill="none"
          stroke="url(#guitarGrad)"
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeDasharray={bodyLen}
          strokeDashoffset={bodyLen * (1 - drawProgress)}
        />
        {/* White-hot inner accent stroke */}
        <path
          d={guitarBodyPath}
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.4"
          strokeOpacity={0.75 * drawProgress}
          strokeDasharray={bodyLen}
          strokeDashoffset={bodyLen * (1 - drawProgress)}
        />

        {/* Pickguard */}
        <path
          d={pickguardPath}
          fill={spec.secondary}
          fillOpacity={0.14 * drawProgress}
          stroke={spec.secondary}
          strokeWidth="2.2"
          strokeOpacity={0.85 * drawProgress}
        />

        {/* Bridge & Humbucker pickups */}
        <g opacity={drawProgress}>
          {/* Bridge */}
          <rect
            x="136"
            y="265"
            width="28"
            height="58"
            rx="4"
            fill="#1f1038"
            stroke="#f8fafc"
            strokeWidth="2"
          />
          {/* Bridge Pickup */}
          <rect
            x="182"
            y="263"
            width="30"
            height="62"
            rx="5"
            fill="#0d061c"
            stroke={spec.primary}
            strokeWidth="2.5"
          />
          {/* Neck Pickup */}
          <rect
            x="246"
            y="264"
            width="28"
            height="60"
            rx="5"
            fill="#0d061c"
            stroke={spec.secondary}
            strokeWidth="2.5"
          />
          {/* Pickup pole dots */}
          {stringYs.map((sy, idx) => (
            <React.Fragment key={idx}>
              <circle cx="197" cy={sy} r="2.2" fill="#ffffff" />
              <circle cx="260" cy={sy} r="2.2" fill="#ffffff" />
            </React.Fragment>
          ))}
          {/* Control knobs */}
          <circle cx="195" cy="356" r="10" fill="#0d061c" stroke={spec.primary} strokeWidth="2.5" />
          <circle cx="228" cy="348" r="10" fill="#0d061c" stroke={spec.secondary} strokeWidth="2.5" />
          <circle cx="256" cy="332" r="5" fill="#ffffff" />
        </g>

        {/* Neck & Fretboard */}
        <g opacity={drawProgress}>
          <polygon
            points="306,272 556,277 556,311 306,316"
            fill="#120826"
            stroke="url(#guitarGrad)"
            strokeWidth="3.2"
          />
          {/* Frets */}
          {[330, 355, 380, 404, 427, 449, 470, 490, 509, 527, 543].map((fx, i) => (
            <line
              key={i}
              x1={fx}
              y1="274"
              x2={fx}
              y2="314"
              stroke="#ffffff"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
          ))}
          {/* Fret inlay markers */}
          {[367, 415, 459, 499].map((mx, i) => (
            <circle key={i} cx={mx} cy="294" r="3.2" fill={spec.primary} opacity="0.85" />
          ))}

          {/* Headstock (modern angular JPOP silhouette) */}
          <path
            d="M 556 277 L 605 262 L 664 268 L 652 308 L 598 318 L 556 311 Z"
            fill="#140724"
            stroke={spec.primary}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* 6 Tuning pegs */}
          {[574, 591, 608, 625, 642, 656].map((px, i) => (
            <g key={i}>
              <line x1={px} y1="265" x2={px - 2} y2="251" stroke="#e2e8f0" strokeWidth="2.4" />
              <circle cx={px - 2} cy="248" r="4.5" fill={spec.secondary} stroke="#ffffff" strokeWidth="1.2" />
            </g>
          ))}
        </g>

        {/* 6 Vibrating Guitar Strings */}
        <g opacity={drawProgress}>
          {stringYs.map((sy, idx) => {
            const pluckDelay = (localFrame - idx * 3 + 240) % 24;
            const vibDecay = Math.exp(-pluckDelay * 0.14);
            const vibAmp = (5.5 - idx * 0.35) * vibDecay * Math.sin(localFrame * (1.8 + idx * 0.25));
            const midX = 350;
            const d = `M 148 ${sy} Q ${midX} ${(sy + vibAmp).toFixed(2)} 556 ${sy}`;
            const glowActive = vibDecay > 0.45;
            return (
              <g key={idx}>
                {glowActive && (
                  <path
                    d={d}
                    fill="none"
                    stroke={spec.primary}
                    strokeWidth="6"
                    strokeOpacity={0.38 * vibDecay}
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke={glowActive ? '#ffffff' : '#f1f5f9'}
                  strokeWidth={idx < 2 ? 2.1 : 1.4}
                  strokeOpacity={0.85}
                />
              </g>
            );
          })}
        </g>

        {/* Electric Pick Spark Burst around picking zone (x=222, y=294) */}
        <g transform="translate(222, 294)" opacity={sparkOpacity * drawProgress}>
          {[0, 45, 95, 145, 200, 255, 310].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = Math.cos(rad) * (sparkDist * 0.45);
            const y1 = Math.sin(rad) * (sparkDist * 0.45);
            const x2 = Math.cos(rad) * sparkDist;
            const y2 = Math.sin(rad) * sparkDist;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 2 === 0 ? '#ffffff' : spec.primary}
                strokeWidth={i % 2 === 0 ? 3 : 2}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </g>
    </svg>
  );
};

/* ============================================================================
 * 02. DRUMS — 4/4 kick pulse rings, recoil snare/toms, cymbals & striking sticks
 * ============================================================================ */
export const DrumsVisual: React.FC<VisualProps> = ({ localFrame, spec }) => {
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 120 },
  });

  // 128 BPM -> ~14 frames per quarter note
  const beatFrames = 14;
  const beatIndex = Math.floor(localFrame / beatFrames);
  const beatFrac = (localFrame % beatFrames) / beatFrames;

  // Kick hits on beats 0, 2 (and syncopated &)
  const isKickBeat = beatIndex % 2 === 0;
  const isSnareBeat = beatIndex % 2 === 1;

  const kickPulse = isKickBeat ? Math.exp(-beatFrac * 6.0) : Math.exp(-(beatFrac + 1) * 5.0);
  const snarePulse = isSnareBeat ? Math.exp(-beatFrac * 6.5) : 0;
  const cymbalShimmer = Math.exp(-beatFrac * 3.5) * Math.sin(localFrame * 1.9);

  // Expanding concentric shockwave rings from bass drum center (435, 395)
  const ring1Radius = 115 + beatFrac * 240;
  const ring1Opacity = (1 - beatFrac) * 0.75;
  const ring2Frac = ((localFrame + 7) % beatFrames) / beatFrames;
  const ring2Radius = 115 + ring2Frac * 220;
  const ring2Opacity = (1 - ring2Frac) * 0.45;

  // Drumstick strike angles
  const leftStickAngle = isSnareBeat
    ? -38 + Math.exp(-beatFrac * 8) * 32
    : -38 + Math.sin(localFrame * 0.25) * 6;
  const rightStickAngle = isKickBeat
    ? 38 - Math.exp(-beatFrac * 8) * 30
    : 38 - Math.sin(localFrame * 0.25) * 6;

  return (
    <svg width="100%" height="620" viewBox="0 0 870 620" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="drumHalo" cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor={spec.primary} stopOpacity="0.35" />
          <stop offset="55%" stopColor={spec.secondary} stopOpacity="0.1" />
          <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cymbalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={spec.secondary} />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={spec.primary} />
        </linearGradient>
      </defs>

      {/* Ambient glow */}
      <circle cx="435" cy="360" r="290" fill="url(#drumHalo)" />

      {/* Expanding 4/4 shockwave rings */}
      <g opacity={enter}>
        <circle
          cx="435"
          cy="390"
          r={ring1Radius}
          fill="none"
          stroke={spec.primary}
          strokeWidth="4"
          strokeOpacity={ring1Opacity}
        />
        <circle
          cx="435"
          cy="390"
          r={ring2Radius}
          fill="none"
          stroke={spec.secondary}
          strokeWidth="2"
          strokeDasharray="14 10"
          strokeOpacity={ring2Opacity}
        />
      </g>

      {/* Drum Kit Group */}
      <g transform={`translate(435, 340) scale(${0.84 + 0.16 * enter}) translate(-435, -340)`}>
        {/* Cymbal Stands */}
        <g stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity="0.65">
          <line x1="185" y1="190" x2="185" y2="530" />
          <line x1="185" y1="490" x2="145" y2="535" />
          <line x1="185" y1="490" x2="225" y2="535" />
          <line x1="685" y1="180" x2="685" y2="530" />
          <line x1="685" y1="490" x2="645" y2="535" />
          <line x1="685" y1="490" x2="725" y2="535" />
          {/* Hi-hat stand */}
          <line x1="115" y1="305" x2="115" y2="535" />
        </g>

        {/* Left Crash Cymbal (tilts & shimmers) */}
        <g transform={`translate(185, 190) rotate(${-14 + cymbalShimmer * 5.5})`}>
          <ellipse cx="0" cy="0" rx="108" ry="18" fill={spec.primary} fillOpacity="0.18" />
          <ellipse cx="0" cy="0" rx="108" ry="18" fill="none" stroke="url(#cymbalGrad)" strokeWidth="4" />
          <ellipse cx="0" cy="-3" rx="26" ry="7" fill="#0d172a" stroke="#ffffff" strokeWidth="2" />
        </g>

        {/* Right Ride Cymbal */}
        <g transform={`translate(685, 180) rotate(${15 - cymbalShimmer * 4.5})`}>
          <ellipse cx="0" cy="0" rx="116" ry="20" fill={spec.secondary} fillOpacity="0.18" />
          <ellipse cx="0" cy="0" rx="116" ry="20" fill="none" stroke="url(#cymbalGrad)" strokeWidth="4" />
          <ellipse cx="0" cy="-3" rx="28" ry="8" fill="#0d172a" stroke="#ffffff" strokeWidth="2" />
        </g>

        {/* Hi-hat Pair */}
        <g transform={`translate(115, ${302 - snarePulse * 5})`}>
          <ellipse cx="0" cy="0" rx="64" ry="11" fill="#0d172a" stroke={spec.secondary} strokeWidth="3" />
          <ellipse cx="0" cy="9" rx="64" ry="11" fill="none" stroke={spec.primary} strokeWidth="2.5" opacity="0.8" />
        </g>

        {/* Twin Rack Toms */}
        <g transform={`translate(352, ${272 + kickPulse * 4})`}>
          <rect x="-56" y="-36" width="112" height="72" rx="12" fill="#0a1628" stroke={spec.secondary} strokeWidth="3.5" />
          <ellipse cx="0" cy="-36" rx="56" ry="13" fill="#132946" stroke="#ffffff" strokeWidth="2.2" />
        </g>
        <g transform={`translate(518, ${272 + kickPulse * 4})`}>
          <rect x="-56" y="-36" width="112" height="72" rx="12" fill="#0a1628" stroke={spec.secondary} strokeWidth="3.5" />
          <ellipse cx="0" cy="-36" rx="56" ry="13" fill="#132946" stroke="#ffffff" strokeWidth="2.2" />
        </g>

        {/* Snare Drum (left side, flashes on beat 2 & 4) */}
        <g transform={`translate(248, ${378 + snarePulse * 7})`}>
          <rect
            x="-68"
            y="-28"
            width="136"
            height="58"
            rx="10"
            fill="#0a1628"
            stroke={snarePulse > 0.35 ? '#ffffff' : spec.primary}
            strokeWidth="3.5"
          />
          <ellipse
            cx="0"
            cy="-28"
            rx="68"
            ry="15"
            fill={spec.primary}
            fillOpacity={0.2 + snarePulse * 0.5}
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          {/* Snare hit flash lines */}
          {snarePulse > 0.2 && (
            <g opacity={snarePulse} stroke="#ffffff" strokeWidth="3" strokeLinecap="round">
              <line x1="-88" y1="-44" x2="-106" y2="-58" />
              <line x1="0" y1="-56" x2="0" y2="-78" />
              <line x1="88" y1="-44" x2="106" y2="-58" />
            </g>
          )}
        </g>

        {/* Floor Tom (right side) */}
        <g transform={`translate(625, ${405 + kickPulse * 5})`}>
          <rect x="-64" y="-50" width="128" height="106" rx="12" fill="#0a1628" stroke={spec.primary} strokeWidth="3.5" />
          <ellipse cx="0" cy="-50" rx="64" ry="15" fill="#132946" stroke={spec.secondary} strokeWidth="2.5" />
          <line x1="-54" y1="56" x2="-60" y2="125" stroke="#94a3b8" strokeWidth="4" />
          <line x1="54" y1="56" x2="60" y2="125" stroke="#94a3b8" strokeWidth="4" />
        </g>

        {/* Central Bass Kick Drum (pulses strongly on kick beat!) */}
        <g transform={`translate(435, 398) scale(${1 + kickPulse * 0.09})`}>
          {/* Chromatic ghost ring */}
          <circle cx="-5" cy="4" r="118" fill="none" stroke="#ff2e93" strokeWidth="3.5" opacity="0.45" />
          {/* Outer neon glow */}
          <circle cx="0" cy="0" r="118" fill="#071324" stroke={spec.primary} strokeWidth="14" strokeOpacity="0.22" />
          {/* Main shell rim */}
          <circle cx="0" cy="0" r="116" fill="#0a1930" stroke={spec.primary} strokeWidth="5" />
          <circle cx="0" cy="0" r="102" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeOpacity="0.8" />
          {/* Inner resonant drumhead pattern */}
          <circle
            cx="0"
            cy="0"
            r={64 + kickPulse * 14}
            fill={spec.primary}
            fillOpacity={0.14 + kickPulse * 0.25}
            stroke={spec.secondary}
            strokeWidth="2.5"
          />
          {/* Kick port hole */}
          <circle cx="44" cy="42" r="22" fill="#030712" stroke={spec.primary} strokeWidth="2.5" />
          {/* Center lightning / pulse emblem */}
          <path
            d="M -42 0 L -18 0 L -8 -26 L 10 26 L 20 0 L 42 0"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Kick drum legs */}
          <line x1="-102" y1="68" x2="-134" y2="128" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
          <line x1="102" y1="68" x2="134" y2="128" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Animated Neon Drumsticks */}
        <g transform={`translate(285, 130) rotate(${leftStickAngle})`}>
          <line x1="-120" y1="0" x2="40" y2="0" stroke={spec.primary} strokeWidth="10" strokeOpacity="0.28" strokeLinecap="round" />
          <line x1="-120" y1="0" x2="40" y2="0" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="44" cy="0" r="7" fill={spec.primary} />
        </g>
        <g transform={`translate(585, 130) rotate(${rightStickAngle})`}>
          <line x1="-40" y1="0" x2="120" y2="0" stroke={spec.secondary} strokeWidth="10" strokeOpacity="0.28" strokeLinecap="round" />
          <line x1="-40" y1="0" x2="120" y2="0" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="-44" cy="0" r="7" fill={spec.secondary} />
        </g>
      </g>
    </svg>
  );
};

/* ============================================================================
 * 03. KEYBOARD — Arpeggio glowing keys, rising light beams, harmonic sine waves
 * ============================================================================ */
export const KeyboardVisual: React.FC<VisualProps> = ({ localFrame, spec }) => {
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  // 14 white keys across 2 octaves
  const whiteCount = 14;
  const keyW = 46;
  const keyH = 176;
  const startX = 113; // 113 + 14*46 = 757 (centered in 870)
  const keyTopY = 330;

  // Black key offsets (relative to white key index, skipping E-F and B-C)
  const blackKeyIndices = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];

  // Musical arpeggio pattern (white key indices played smoothly over time)
  const arpPattern = [0, 2, 4, 6, 7, 9, 11, 9, 7, 4, 5, 8, 10, 12, 10, 7];
  const stepFloat = localFrame / 9;
  const currentStep = Math.floor(stepFloat) % arpPattern.length;
  const prevStep = (currentStep - 1 + arpPattern.length) % arpPattern.length;
  const stepFrac = stepFloat - Math.floor(stepFloat);

  const activeWhiteKey = arpPattern[currentStep];
  const trailingWhiteKey = arpPattern[prevStep];

  // Multi-layered harmonic sine waves flowing behind keyboard
  const harmonic1 = buildWavePath(840, 200, 68, 2.0, localFrame * 0.12, 80, 0);
  const harmonic2 = buildWavePath(840, 200, 48, 3.0, -localFrame * 0.09 + 1.5, 80, 0);
  const harmonic3 = buildWavePath(840, 200, 32, 4.5, localFrame * 0.16 + 3.0, 80, 0);

  return (
    <svg width="100%" height="620" viewBox="0 0 870 620" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="keysHalo" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor={spec.primary} stopOpacity="0.32" />
          <stop offset="55%" stopColor={spec.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lightBeam" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={spec.primary} stopOpacity="0.85" />
          <stop offset="45%" stopColor={spec.secondary} stopOpacity="0.35" />
          <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="synthChassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b0e36" />
          <stop offset="100%" stopColor="#0c061c" />
        </linearGradient>
      </defs>

      {/* Ambient glow */}
      <ellipse cx="435" cy="295" rx="360" ry="220" fill="url(#keysHalo)" />

      {/* Multi-layered harmonic chord sine waves */}
      <g transform="translate(15, 0)" opacity={0.9 * enter}>
        <path d={harmonic1} fill="none" stroke={spec.primary} strokeWidth="9" strokeOpacity="0.18" />
        <path d={harmonic1} fill="none" stroke={spec.primary} strokeWidth="3" />
        <path d={harmonic2} fill="none" stroke={spec.secondary} strokeWidth="2.5" strokeOpacity="0.85" />
        <path d={harmonic3} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.55" />
      </g>

      {/* Rising Neon Light Beams shooting up from active arpeggio keys */}
      <g opacity={enter}>
        {[
          { keyIdx: activeWhiteKey, intensity: 1 - stepFrac * 0.35 },
          { keyIdx: trailingWhiteKey, intensity: (1 - stepFrac) * 0.5 },
        ].map((item, idx) => {
          const bx = startX + item.keyIdx * keyW;
          const beamH = 190 + item.intensity * 90;
          return (
            <g key={idx} opacity={item.intensity}>
              <rect
                x={bx + 2}
                y={keyTopY - beamH}
                width={keyW - 4}
                height={beamH}
                fill="url(#lightBeam)"
              />
              <circle
                cx={bx + keyW / 2}
                cy={keyTopY - beamH * 0.65}
                r={5 + item.intensity * 4}
                fill="#ffffff"
                opacity={item.intensity}
              />
            </g>
          );
        })}
      </g>

      {/* Synthesizer Body & Keyboard */}
      <g transform={`translate(0, ${(1 - enter) * 60})`} opacity={enter}>
        {/* Chromatic ghost border */}
        <rect
          x="74"
          y="264"
          width="716"
          height="268"
          rx="20"
          fill="none"
          stroke="#00f5ff"
          strokeWidth="3"
          opacity="0.38"
        />

        {/* Main synth chassis */}
        <rect
          x="80"
          y="258"
          width="710"
          height="268"
          rx="20"
          fill="url(#synthChassis)"
          stroke={spec.primary}
          strokeWidth="4"
        />

        {/* Top Control Panel (Knobs, OLED screen, sliders) */}
        <rect x="104" y="274" width="662" height="44" rx="8" fill="#090414" stroke={`${spec.primary}66`} strokeWidth="1.5" />

        {/* Mini OLED Synth Display */}
        <rect x="360" y="281" width="150" height="30" rx="5" fill="#170b30" stroke={spec.secondary} strokeWidth="1.5" />
        <path
          d={`M 372 296 Q 395 ${284 + Math.sin(localFrame * 0.25) * 9}, 418 296 T 465 296 T 498 296`}
          fill="none"
          stroke={spec.secondary}
          strokeWidth="2.2"
        />

        {/* Rotary Knobs (left) */}
        {[136, 178, 220, 262].map((kx, i) => {
          const rot = (localFrame * (1.2 + i * 0.5) + i * 45) % 360;
          return (
            <g key={i} transform={`translate(${kx}, 296)`}>
              <circle r="13" fill="#150a2c" stroke={i % 2 === 0 ? spec.primary : spec.secondary} strokeWidth="2.2" />
              <line
                x1="0"
                y1="0"
                x2={Math.cos((rot * Math.PI) / 180) * 9}
                y2={Math.sin((rot * Math.PI) / 180) * 9}
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Status LEDs (right) */}
        {[556, 594, 632, 670, 708, 738].map((lx, i) => {
          const lit = (currentStep + i) % 3 === 0;
          return (
            <rect
              key={i}
              x={lx}
              y="289"
              width="18"
              height="14"
              rx="3"
              fill={lit ? spec.secondary : '#20123d'}
              stroke={spec.primary}
              strokeWidth="1.2"
            />
          );
        })}

        {/* White Keys */}
        {Array.from({ length: whiteCount }, (_, i) => {
          const x = startX + i * keyW;
          const isPrimaryLit = i === activeWhiteKey;
          const isTrailLit = i === trailingWhiteKey;
          const pressOffset = isPrimaryLit ? 7 : isTrailLit ? 3 : 0;

          return (
            <g key={i}>
              <rect
                x={x + 1.5}
                y={keyTopY + pressOffset}
                width={keyW - 3}
                height={keyH - pressOffset}
                rx="5"
                fill={
                  isPrimaryLit
                    ? spec.primary
                    : isTrailLit
                      ? `${spec.secondary}88`
                      : '#f8fafc'
                }
                fillOpacity={isPrimaryLit ? 0.95 : isTrailLit ? 0.7 : 0.92}
                stroke={isPrimaryLit ? '#ffffff' : '#1e1038'}
                strokeWidth={isPrimaryLit ? 2.5 : 2}
              />
              {/* Bottom key bevel highlight */}
              {isPrimaryLit && (
                <rect
                  x={x + 6}
                  y={keyTopY + keyH - 18}
                  width={keyW - 12}
                  height="8"
                  rx="3"
                  fill="#ffffff"
                />
              )}
            </g>
          );
        })}

        {/* Black Keys */}
        {blackKeyIndices.map((whiteIdx, idx) => {
          const bx = startX + (whiteIdx + 1) * keyW - 15;
          const blackLit = (currentStep + idx) % 7 === 0 && stepFrac < 0.5;
          return (
            <rect
              key={idx}
              x={bx}
              y={keyTopY}
              width="30"
              height="108"
              rx="4"
              fill={blackLit ? spec.secondary : '#0b0618'}
              stroke={blackLit ? '#ffffff' : spec.primary}
              strokeWidth={blackLit ? 2.2 : 1.6}
            />
          );
        })}
      </g>
    </svg>
  );
};

/* ============================================================================
 * 04. VOCAL — Condenser mic, radial voice spectrum, breathing rings, lyric waves
 * ============================================================================ */
export const VocalVisual: React.FC<VisualProps> = ({ localFrame, spec }) => {
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 105 },
  });

  const cx = 435;
  const cy = 248;

  // Breathing voice intensity
  const voiceBreath = 0.5 + 0.5 * Math.sin(localFrame * 0.16);

  // Radial voice spectrum bars around mic capsule (36 bars)
  const radialBars = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2;
    const harmonic =
      0.5 +
      0.5 * Math.sin(localFrame * 0.24 + i * 0.55) * Math.cos(localFrame * 0.14 - i * 0.35);
    const barLen = 22 + (harmonic * 0.72 + voiceBreath * 0.28) * 92;
    const innerR = 96;
    const x1 = cx + Math.cos(angle) * innerR;
    const y1 = cy + Math.sin(angle) * innerR;
    const x2 = cx + Math.cos(angle) * (innerR + barLen);
    const y2 = cy + Math.sin(angle) * (innerR + barLen);
    return { x1, y1, x2, y2, i };
  });

  // Concentric breathing rings expanding from mic capsule
  const rings = [0, 1, 2].map((idx) => {
    const p = ((localFrame + idx * 30) % 90) / 90;
    return {
      r: 86 + p * 215,
      opacity: (1 - p) * 0.65,
    };
  });

  // Flowing lyric-wave ribbons left & right
  const ribbon1 = buildWavePath(840, 248, 42 + voiceBreath * 28, 2.5, localFrame * 0.16, 72, 0);
  const ribbon2 = buildWavePath(840, 248, 28 + voiceBreath * 20, 3.8, -localFrame * 0.2 + 1.1, 72, 0);

  return (
    <svg width="100%" height="620" viewBox="0 0 870 620" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="vocalSpotlight" cx="50%" cy="40%" r="52%">
          <stop offset="0%" stopColor={spec.primary} stopOpacity="0.34" />
          <stop offset="50%" stopColor={spec.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="micGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={spec.primary} />
          <stop offset="100%" stopColor={spec.secondary} />
        </linearGradient>
      </defs>

      {/* Vocal spotlight aura */}
      <circle cx={cx} cy={cy} r="295" fill="url(#vocalSpotlight)" />

      {/* Flowing lyric ribbons behind */}
      <g transform="translate(15, 0)" opacity={0.75 * enter}>
        <path d={ribbon1} fill="none" stroke={spec.secondary} strokeWidth="2.5" strokeOpacity="0.7" />
        <path d={ribbon2} fill="none" stroke={spec.primary} strokeWidth="2" strokeOpacity="0.85" strokeDasharray="8 6" />
      </g>

      {/* Breathing concentric soundwave rings */}
      <g opacity={enter}>
        {rings.map((ring, idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={ring.r}
            fill="none"
            stroke={idx % 2 === 0 ? spec.primary : spec.secondary}
            strokeWidth={idx === 0 ? 3 : 2}
            strokeOpacity={ring.opacity}
          />
        ))}
      </g>

      {/* Radial Circular Voice Spectrum */}
      <g opacity={enter}>
        {radialBars.map((b) => (
          <line
            key={b.i}
            x1={b.x1}
            y1={b.y1}
            x2={b.x2}
            y2={b.y2}
            stroke={b.i % 3 === 0 ? '#ffffff' : b.i % 2 === 0 ? spec.primary : spec.secondary}
            strokeWidth={b.i % 2 === 0 ? 4.5 : 3}
            strokeLinecap="round"
            strokeOpacity="0.9"
          />
        ))}
      </g>

      {/* Condenser Microphone + Shock Mount + Stand */}
      <g transform={`translate(${cx}, 320) scale(${0.86 + 0.14 * enter}) translate(${-cx}, -320)`}>
        {/* Chromatic offset silhouette */}
        <rect
          x={cx - 47}
          y="162"
          width="86"
          height="174"
          rx="43"
          fill="none"
          stroke="#ff2e93"
          strokeWidth="3.5"
          opacity="0.4"
        />

        {/* Mic stand pole & base (use rect instead of vertical line so linearGradient renders) */}
        <rect
          x={cx - 4.5}
          y="388"
          width="9"
          height="180"
          rx="4.5"
          fill="url(#micGrad)"
        />
        <rect
          x={cx - 12}
          y="384"
          width="24"
          height="14"
          rx="4"
          fill="#0b171b"
          stroke={spec.primary}
          strokeWidth="2.5"
        />
        <ellipse cx={cx} cy="568" rx="92" ry="15" fill="#0d1b18" stroke={spec.secondary} strokeWidth="3.5" />

        {/* Shock mount U-cradle */}
        <path
          d={`M ${cx - 68} 290 L ${cx - 68} 352 C ${cx - 68} 404, ${cx + 68} 404, ${cx + 68} 352 L ${cx + 68} 290`}
          fill="none"
          stroke={spec.secondary}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line x1={cx - 68} y1="316" x2={cx - 44} y2="316" stroke="#ffffff" strokeWidth="3" />
        <line x1={cx + 44} y1="316" x2={cx + 68} y2="316" stroke="#ffffff" strokeWidth="3" />

        {/* Mic capsule outer glow */}
        <rect
          x={cx - 44}
          y="158"
          width="88"
          height="182"
          rx="44"
          fill="#0a1617"
          stroke={spec.primary}
          strokeWidth="12"
          strokeOpacity="0.22"
        />
        {/* Mic body main stroke */}
        <rect
          x={cx - 44}
          y="158"
          width="88"
          height="182"
          rx="44"
          fill="#0b171b"
          stroke="url(#micGrad)"
          strokeWidth="4.5"
        />

        {/* Upper mesh grille horizontal lines */}
        {[182, 198, 214, 230, 246].map((gy, i) => (
          <line
            key={i}
            x1={cx - 32}
            y1={gy}
            x2={cx + 32}
            y2={gy}
            stroke={i === 2 ? '#ffffff' : spec.primary}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeOpacity={0.7 + voiceBreath * 0.3}
          />
        ))}

        {/* Center glowing band */}
        <rect x={cx - 44} y="256" width="88" height="12" fill={spec.primary} />

        {/* Lower body power LED */}
        <circle cx={cx} cy="296" r="7" fill={spec.primary} />
        <circle cx={cx} cy="296" r="3" fill="#ffffff" />
      </g>
    </svg>
  );
};

/* ============================================================================
 * Mini Instrument Icon (for Intro & Outro cards)
 * ============================================================================ */
export const MiniInstrumentIcon: React.FC<{
  id: InstrumentSpec['id'];
  color: string;
  size?: number;
}> = ({ id, color, size = 64 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {id === 'guitar' && (
        <g stroke={color} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 16 42 C 11 47, 13 55, 20 55 C 27 55, 31 50, 31 44 L 46 29 L 54 17 L 48 11 L 36 19 L 21 34 C 18 36, 18 39, 16 42 Z" />
          <line x1="21" y1="44" x2="49" y2="16" stroke="#ffffff" strokeWidth="1.6" />
        </g>
      )}
      {id === 'drums' && (
        <g stroke={color} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="39" r="15" />
          <circle cx="32" cy="39" r="6" stroke="#ffffff" strokeWidth="1.8" />
          <line x1="12" y1="16" x2="28" y2="26" />
          <line x1="52" y1="16" x2="36" y2="26" />
        </g>
      )}
      {id === 'keyboard' && (
        <g stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="18" width="48" height="28" rx="4" />
          <line x1="20" y1="18" x2="20" y2="46" />
          <line x1="32" y1="18" x2="32" y2="46" />
          <line x1="44" y1="18" x2="44" y2="46" />
          <rect x="17" y="18" width="6" height="16" fill={color} />
          <rect x="29" y="18" width="6" height="16" fill="#ffffff" />
          <rect x="41" y="18" width="6" height="16" fill={color} />
        </g>
      )}
      {id === 'vocal' && (
        <g stroke={color} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="23" y="10" width="18" height="26" rx="9" />
          <path d="M 16 28 C 16 39, 48 39, 48 28" />
          <line x1="32" y1="39" x2="32" y2="54" />
          <line x1="22" y1="54" x2="42" y2="54" />
          <line x1="27" y1="18" x2="37" y2="18" stroke="#ffffff" strokeWidth="1.8" />
          <line x1="27" y1="24" x2="37" y2="24" stroke="#ffffff" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};
