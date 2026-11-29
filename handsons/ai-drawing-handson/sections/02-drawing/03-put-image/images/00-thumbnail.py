# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（クリックした画像がキャンバスに乗る）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "画像をクリックして、キャンバスに置く", scale="xl")

pal = c.sticky(110, 92, 120, 160, color="yellow")
c.emoji("1f436", 146, 100, 48)
c.emoji("1f426", 146, 150, 48)
c.emoji("1f41f", 146, 200, 48)

cv = c.sticky(440, 92, 360, 160, color="gray")
c.raw('<path d="M 470 225 C 530 200, 570 235, 630 190 S 710 130, 770 205" fill="none" '
      'stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>')
c.emoji("1f436", 476, 104, 64)
c.link(pal, cv, label="drawImage", label_scale="sm", label_font="technical")

c.text(450, 276, "線の上に、画像も描ける", scale="sm")

c.save("00-thumbnail.svg")
