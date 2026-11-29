# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（押す → 動かす → 離す の間だけ線が伸びる）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ドラッグした跡が、線になる", scale="xl")

c.sticky(90, 90, 420, 160, color="gray")
c.raw('<path d="M 140 210 C 190 120, 250 120, 290 170 S 380 230, 420 140" fill="none" '
      'stroke="#3b82f6" stroke-width="6" stroke-linecap="round"/>')
c.emoji("1f5b1", 420, 128, 48)

e1 = c.sticky(600, 92, 220, 44, color="green")
c.text(710, 121, "mousedown 描きはじめ", scale="sm", font="technical", fill=PALETTE["green"]["text"])
e2 = c.sticky(600, 148, 220, 44, color="blue")
c.text(710, 177, "mousemove 線をのばす", scale="sm", font="technical", fill=PALETTE["blue"]["text"])
e3 = c.sticky(600, 204, 220, 44, color="orange")
c.text(710, 233, "mouseup 描きおわり", scale="sm", font="technical", fill=PALETTE["orange"]["text"])

c.text(300, 276, "押している間だけ描く", scale="sm")

c.save("00-thumbnail.svg")
