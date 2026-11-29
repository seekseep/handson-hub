# 00-thumbnail.svg
# スキーマ: CONTAINER（キャンバスという枠の中に図形を描く）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "キャンバスに、図形を描く", scale="xl")

ctx = c.node(150, 165, "2D コンテキスト", emoji_cp="1f58c")
cv = c.sticky(380, 90, 400, 160, color="gray")
c.raw('<rect x="420" y="125" width="110" height="74" fill="#add8e6" stroke="#3b82f6" stroke-width="2"/>')
c.raw('<circle cx="610" cy="160" r="40" fill="#f08080" stroke="#ef4444" stroke-width="2"/>')
c.raw('<polyline points="680,215 710,130 745,215" fill="none" stroke="#0f172a" stroke-width="4" '
      'stroke-linecap="round" stroke-linejoin="round"/>')
c.link(ctx, cv, label="描く", label_scale="sm")

c.text(580, 276, "fillRect / arc / lineTo", scale="sm", font="technical")

c.save("00-thumbnail.svg")
