import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "合体すると大きくなる", scale="title", anchor="middle")

# 小さいボール2つ
c.emoji("26ab", 70, 150, 60)
c.text(100, 232, "小", scale="label", anchor="middle")

c.text(175, 190, "+", scale="heading", anchor="middle")

c.emoji("26ab", 210, 150, 60)
c.text(240, 232, "小", scale="label", anchor="middle")

# 合体の矢印
c.connector(300, 180, 400, 180, label="合体", primary=True)

# 大きいボール
c.emoji("26ab", 430, 120, 120)
c.text(490, 262, "大", scale="heading", anchor="middle")

c.text(320, 320, "同じ大きさ同士 → ひと回り大きく育つ", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
