from manim import *
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))
from shared.theme import FONT_KR, BG_COLOR, TEXT_PRIMARY, TEXT_MUTED, ACCENT


class DemoScene(Scene):
    def construct(self):
        self.camera.background_color = BG_COLOR

        title = Text("Reels Lab", font=FONT_KR, font_size=64, color=TEXT_PRIMARY, weight=BOLD)
        subtitle = Text("Manim 9:16 세로 테스트", font=FONT_KR, font_size=32, color=TEXT_MUTED)
        subtitle.next_to(title, DOWN, buff=0.4)

        formula = MathTex(r"e^{i\pi} + 1 = 0", font_size=72, color=ACCENT)
        formula.next_to(subtitle, DOWN, buff=0.9)

        self.play(Write(title))
        self.play(FadeIn(subtitle, shift=UP * 0.2))
        self.play(Write(formula))
        self.wait(1)
