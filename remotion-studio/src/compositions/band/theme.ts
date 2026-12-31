export interface InstrumentSpec {
  id: 'guitar' | 'drums' | 'keyboard' | 'vocal';
  indexLabel: string;
  shortLabel: string;
  koreanName: string;
  englishName: string;
  slogan: string;
  bpmLabel: string;
  primary: string;
  secondary: string;
  glow: string;
  bgTint: string;
  startFrame: number;
  durationFrames: number;
}

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;
export const TOTAL_FRAMES = 900; // 30s

// 릴스 UI 회피 영역: 상단 180px, 하단 360px, 우측 140px (+ 우측 24px 여유 패딩)
export const SAFE_AREA = {
  left: 70,
  top: 180,
  right: 164,
  bottom: 360,
  width: VIDEO_WIDTH - 70 - 164, // 846
  height: VIDEO_HEIGHT - 180 - 360, // 1380
} as const;

export const FONT_KR = '"Noto Sans CJK KR", "Noto Sans KR", sans-serif';
export const FONT_MONO = '"JetBrains Mono", "Fira Code", "Courier New", monospace';

export const INTRO_START = 0;
export const INTRO_DURATION = 90;

export const OUTRO_START = 810;
export const OUTRO_DURATION = 90;

export const INSTRUMENTS: InstrumentSpec[] = [
  {
    id: 'guitar',
    indexLabel: '01',
    shortLabel: 'GUITAR',
    koreanName: '일렉기타',
    englishName: 'ELECTRIC GUITAR',
    slogan: '밤공기를 가르는 날카로운 전율',
    bpmLabel: 'CH.01 // OVERDRIVE',
    primary: '#ff2e93',
    secondary: '#a855f7',
    glow: 'rgba(255, 46, 147, 0.65)',
    bgTint: '#2b0a2f',
    startFrame: 90,
    durationFrames: 180,
  },
  {
    id: 'drums',
    indexLabel: '02',
    shortLabel: 'DRUMS',
    koreanName: '드럼',
    englishName: 'DRUMS',
    slogan: '심장을 두드리는 밤의 맥박',
    bpmLabel: 'CH.02 // 128 BPM',
    primary: '#00f5ff',
    secondary: '#22f3d2',
    glow: 'rgba(0, 245, 255, 0.65)',
    bgTint: '#062638',
    startFrame: 270,
    durationFrames: 180,
  },
  {
    id: 'keyboard',
    indexLabel: '03',
    shortLabel: 'KEYS',
    koreanName: '키보드',
    englishName: 'KEYBOARD',
    slogan: '어둠 속에 색채를 채우는 선율',
    bpmLabel: 'CH.03 // SYNTH PAD',
    primary: '#c084fc',
    secondary: '#ff5ec4',
    glow: 'rgba(192, 132, 252, 0.65)',
    bgTint: '#210e3b',
    startFrame: 450,
    durationFrames: 180,
  },
  {
    id: 'vocal',
    indexLabel: '04',
    shortLabel: 'VOCAL',
    koreanName: '보컬',
    englishName: 'VOCAL',
    slogan: '모든 소리를 하나로 잇는 목소리',
    bpmLabel: 'CH.04 // LEAD VOX',
    primary: '#d9ff3f',
    secondary: '#22f3d2',
    glow: 'rgba(217, 255, 63, 0.62)',
    bgTint: '#152a24',
    startFrame: 630,
    durationFrames: 180,
  },
];

export const CUT_FRAMES = [90, 270, 450, 630, 810];

export function getActiveInstrumentIndex(frame: number): number {
  for (let i = 0; i < INSTRUMENTS.length; i++) {
    const inst = INSTRUMENTS[i];
    if (frame >= inst.startFrame && frame < inst.startFrame + inst.durationFrames) {
      return i;
    }
  }
  return -1;
}

export function getActivePalette(frame: number): {
  primary: string;
  secondary: string;
  bgTint: string;
} {
  const idx = getActiveInstrumentIndex(frame);
  if (idx >= 0) {
    const inst = INSTRUMENTS[idx];
    return {
      primary: inst.primary,
      secondary: inst.secondary,
      bgTint: inst.bgTint,
    };
  }
  if (frame < 90) {
    return {
      primary: '#a855f7',
      secondary: '#00f5ff',
      bgTint: '#180c36',
    };
  }
  return {
    primary: '#22f3d2',
    secondary: '#ff2e93',
    bgTint: '#1b0d38',
  };
}
