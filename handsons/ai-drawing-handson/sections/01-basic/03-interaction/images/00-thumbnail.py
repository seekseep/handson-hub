# 00-thumbnail.svg
# スキーマ: SCALE（ボタンで数が上下する）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ボタンを押すと、数が変わる", scale="xl")

minus = c.sticky(150, 130, 150, 64, color="blue")
c.text(225, 170, "− 減らす", scale="md", fill=PALETTE["blue"]["text"])
plus = c.sticky(600, 130, 150, 64, color="pink")
c.text(675, 170, "＋ 増やす", scale="md", fill=PALETTE["pink"]["text"])
num = c.ellipse(450, 162, 58, 58, color="yellow")
c.text(450, 178, "3", scale="xxl")
c.link(minus, num, label="click", label_scale="sm", label_font="technical", label_pos="above")
c.link(plus, num, label="click", label_scale="sm", label_font="technical", label_pos="above")

c.text(450, 268, "JavaScript でクリックを受けとって、表示を書きかえる", scale="sm")

c.save("00-thumbnail.svg")
