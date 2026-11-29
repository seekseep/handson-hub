import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "合体でスコアが増える", scale="title", anchor="middle")

# 合体(2つのフルーツがぶつかって💥)
c.sticky(50, 110, 210, 160, color="purple")
c.emoji("1f347", 80, 150, 48)
c.emoji("1f347", 160, 150, 48)
c.emoji("1f4a5", 120, 145, 56)
c.text(155, 245, "合体！", scale="heading", anchor="middle")

# 加点の矢印
c.connector(268, 190, 372, 190, label="+ 段階×10", primary=True)

# スコアが増える
c.sticky(382, 110, 208, 160, color="orange")
c.emoji("1f522", 415, 145, 46)
c.emoji("1f3c6", 490, 145, 46)
c.text(486, 245, "スコア UP", scale="heading", anchor="middle")

c.text(320, 305, "大きく育てての合体ほど高得点", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
