# 00-thumbnail.svg
# スキーマ: CONTAINER（決めた型に合わせて答えが入る）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "返ってくる JSON の形を、先に決める", scale="xl")

sch = c.sticky(50, 95, 220, 150, color="purple")
c.text(160, 126, "スキーマ", scale="md", fill=PALETTE["purple"]["text"])
c.text(160, 160, "name\nage\nhometown\nfavorites", scale="sm", font="technical")
ai = c.node(450, 165, "OpenAI API", emoji_cp="1f916")
res = c.sticky(630, 95, 220, 150, color="green")
c.text(740, 126, "JSON", scale="md", fill=PALETTE["green"]["text"])
c.text(740, 160, 'name: "さくら"\nage: 24\nhometown: "札幌"\nfavorites: [...]', scale="sm", font="technical")
c.link(sch, ai, label="形を指定", label_scale="sm", label_pos="above")
c.link(ai, res, label="同じ形", label_scale="sm", label_pos="above")

c.text(450, 276, "Structured Outputs", scale="sm", font="technical")

c.save("00-thumbnail.svg")
