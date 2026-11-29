# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（画像を送ると説明が返ってくる）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "画像を送って、説明してもらう", scale="xl")

img = c.node(150, 160, "画像", emoji_cp="1f436")
ai = c.node(450, 160, "OpenAI API", emoji_cp="1f916")
ans = c.speech(610, 112, 220, 84, color="blue")
c.text(720, 160, "犬が座っています", scale="md", fill=PALETTE["blue"]["text"])
c.link(img, ai, label="Base64", label_scale="sm", label_font="technical")
c.link(ai, ans, primary=False)

c.text(450, 268, "テキストといっしょに、画像をリクエストに入れる", scale="sm")

c.save("00-thumbnail.svg")
