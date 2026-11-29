import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "大きさで色を変える", scale="title", anchor="middle")

# grade 0: small red
c.emoji("1f534", 92, 150, 48)
c.text(116, 226, "grade 0", scale="label", anchor="middle")
c.text(116, 252, "小", scale="caption", anchor="middle")

# grade 1: medium yellow
c.emoji("1f7e1", 268, 132, 84)
c.text(310, 244, "grade 1", scale="label", anchor="middle")
c.text(310, 270, "中", scale="caption", anchor="middle")

# grade 2: large green
c.emoji("1f7e2", 470, 108, 120)
c.text(530, 258, "grade 2", scale="label", anchor="middle")
c.text(530, 284, "大", scale="caption", anchor="middle")

# connectors showing progression
c.connector(150, 174, 260, 174, label="大きく", primary=True)
c.connector(360, 174, 460, 174, label="大きく", primary=True)

c.save("00-thumbnail.svg")
