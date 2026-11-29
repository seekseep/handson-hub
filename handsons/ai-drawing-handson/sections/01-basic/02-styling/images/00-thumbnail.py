# 00-thumbnail.svg
# スキーマ: LINK（HTML と CSS が合わさって見た目が決まる）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "CSS で、見た目を変える", scale="xl")

html = c.node(150, 130, "index.html", emoji_cp="1f4dd", w=100, h=70, label_scale="md")
css = c.node(150, 230, "style.css", emoji_cp="1f3a8", w=100, h=70, label_scale="md")
win = c.sticky(420, 100, 360, 140, color="gray")
c.text(600, 131, "ブラウザ", scale="sm", fill=PALETTE["gray"]["text"])
c.text(600, 197, "Hello World", scale="xxl", fill="#ef4444")
c.link(html, win)
c.link(css, win, primary=False)

c.text(600, 276, ".title { color: red; }", scale="sm", font="technical")

c.save("00-thumbnail.svg")
