# 00-thumbnail.svg
# スキーマ: CYCLE（メッセージを送ると応答が返ってくる）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ブラウザから、AI に話しかける", scale="xl")

br = c.node(200, 160, "ブラウザ", emoji_cp="1f310")
ai = c.node(700, 160, "OpenAI API", emoji_cp="1f916")
c.link(br, ai, label="メッセージ", label_scale="sm", offset=22)
c.link(ai, br, label="AI の応答", label_scale="sm", offset=22, primary=False)

c.text(450, 268, "Chat Completions を fetch で呼ぶ", scale="sm")

c.save("00-thumbnail.svg")
