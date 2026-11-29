# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（HTML ファイルをブラウザで開くと文字が出る）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "HTML で、文字を表示する", scale="xl")

html = c.node(165, 165, "index.html", emoji_cp="1f4dd")
win = c.sticky(400, 95, 380, 140, color="gray")
c.text(590, 126, "ブラウザ", scale="sm", fill=PALETTE["gray"]["text"])
c.text(590, 192, "Hello World", scale="xxl")
c.link(html, win, label="開く", label_scale="sm")

c.text(450, 272, "<h1> で見出しにする", scale="sm", font="technical")

c.save("00-thumbnail.svg")
