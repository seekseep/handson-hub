import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "10個落とすとゲームオーバー", scale="title", anchor="middle")

# 落とすボール
c.emoji("1f535", 80, 150, 64)
c.text(112, 240, "ボールを落とす", scale="label", anchor="middle")

# カウンタ 10/10
c.sticky(268, 140, 104, 88, color="orange")
c.emoji("1f522", 284, 150, 40)
c.text(320, 210, "10 / 10", scale="heading", anchor="middle")
c.text(320, 258, "上限に到達", scale="caption", anchor="middle")

# ゲームオーバー
c.emoji("274c", 500, 150, 64)
c.text(532, 240, "ゲームオーバー", scale="label", anchor="middle")

c.connector(176, 182, 262, 182, label="数える", primary=True)
c.connector(378, 182, 494, 182, label="達したら", primary=True)

c.save("00-thumbnail.svg")
