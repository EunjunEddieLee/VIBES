# Reels Lab 프로젝트 규칙

## 공통 포맷
- 해상도: 1080x1920 (9:16 세로형), 30fps 기본
- 한글 폰트: `Noto Sans CJK KR` 사용 (컨테이너 설치 완료)
- 릴스 UI 세이프존: 상단 180px, 하단 360px, 우측 140px 안에는 핵심 텍스트·그래프를 배치하지 말 것
  - Remotion: `src/shared/SafeZoneOverlay.tsx`로 시각 확인 가능
  - Manim: `manim-lab/shared/theme.py`의 `SAFE_TOP/BOTTOM/LEFT/RIGHT` 상수 참고

## 렌더링 및 검수 명령어
- Remotion 스틸 확인: `cd remotion-studio && npx remotion still DemoReel ../out/demo.png --frame=45`
- Three.js(swangle) 스틸 확인: `cd remotion-studio && npx remotion still ThreeDemo ../out/three.png --frame=45`
- Remotion 최종 렌더링: `cd remotion-studio && npx remotion render <CompId> ../out/<name>.mp4`
- Manim 빠른 프리뷰(저화질): `cd manim-lab && .venv/bin/manim -ql scenes/demo_scene.py DemoScene`
- Manim 최종 렌더링(고화질): `cd manim-lab && .venv/bin/manim -qh scenes/demo_scene.py DemoScene`
- 키프레임 6장 추출: `bash scripts/extract-frames.sh out/<name>.mp4`

## 작업 원칙
- 3D/애니메이션 구현 전 반드시 `scenes.md`로 초 단위 샷 리스트를 먼저 합의한다.
- 렌더링 직후 `extract-frames.sh`로 키프레임을 추출해 텍스트 겹침·세이프존 침범 여부를 점검한다.
