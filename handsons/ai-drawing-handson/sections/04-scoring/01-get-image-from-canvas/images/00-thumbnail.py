# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（描いた絵 → 画像にして送る → 点数とコメント）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "描いた絵を、AI に採点してもらう", scale="xl")

cv = c.sticky(50, 100, 210, 140, color="gray")
c.raw('<path d="M 80 210 C 110 140, 160 230, 200 170 S 240 130, 245 200" fill="none" '
      'stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>')
c.emoji("1f426", 130, 112, 56)
ai = c.node(450, 170, "OpenAI API", emoji_cp="1f916")
res = c.sticky(640, 100, 210, 140, color="yellow")
c.text(745, 160, "85 点", scale="xxl", fill=PALETTE["yellow"]["text"])
c.text(745, 205, "よく描けています", scale="sm")
c.link(cv, ai, label="toDataURL", label_scale="sm", label_font="technical", label_pos="above")
c.link(ai, res, label="点数と講評", label_scale="sm", label_pos="above")

c.text(450, 276, "キャンバスを画像にして送る", scale="sm")

c.save("00-thumbnail.svg")
