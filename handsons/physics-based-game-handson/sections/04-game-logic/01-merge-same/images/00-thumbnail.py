import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "ぶつかると1つになる", scale="title", anchor="middle")

# 左: 同じボール2つが衝突
c.emoji("26ab", 70, 150, 70)
c.emoji("1f4a5", 138, 158, 60)
c.emoji("26ab", 190, 150, 70)

c.text(165, 260, "同じボールが2つ", scale="label", anchor="middle")

# 矢印で合体
c.connector(285, 185, 400, 185, label="MERGE", primary=True)

# 右: 1つに合体
c.emoji("26ab", 460, 145, 80)
c.text(500, 260, "1つに合体", scale="heading", anchor="middle")

c.text(320, 315, "2 → 1", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
