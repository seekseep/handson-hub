import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "まず仕組み、装飾はあとで", scale="title", anchor="middle")

# 左: まず仕組みを作る
c.sticky(70, 110, 200, 170, color="blue")
c.emoji("2699", 140, 140, 60)
c.text(170, 235, "まず仕組み", scale="heading", anchor="middle")
c.text(170, 262, "灰色の円で完成させる", scale="caption", anchor="middle")

# 中央: 順序の矢印
c.connector(285, 195, 370, 195, label="固まってから", primary=True)

# 右: あとから装飾を乗せる
c.sticky(370, 110, 200, 170, color="orange")
c.emoji("1f34e", 400, 135, 52)
c.emoji("1f50a", 468, 135, 52)
c.text(470, 235, "装飾はあと", scale="heading", anchor="middle")
c.text(470, 262, "画像・音は数行で乗る", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
