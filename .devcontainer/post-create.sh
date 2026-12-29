#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo ">>> [1/3] Claude Code CLI 설치"
npm install -g @anthropic-ai/claude-code

echo ">>> [2/3] Manim 가상환경 및 패키지 설치"
cd "$REPO_ROOT/manim-lab"
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
deactivate

echo ">>> [3/3] Remotion + Three.js 의존성 설치"
cd "$REPO_ROOT/remotion-studio"
npm install
npx remotion browser ensure

echo ">>> 환경 준비 완료. 터미널에 'claude'를 입력해 시작하세요."
