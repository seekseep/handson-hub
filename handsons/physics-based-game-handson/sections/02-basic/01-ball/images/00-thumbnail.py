import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "ボールを表示する", scale="title", anchor="middle")

# 画面(枠) を付箋で表現
c.sticky(210, 90, 220, 220, color="yellow")

# 枠の中央にボール
c.emoji("26ab", 288, 168, 64)

# ラベル
c.text(320, 296, "画面の中央に円を1個", scale="label", anchor="middle")
c.text(320, 336, "まだ動かない ただ表示するだけ", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
