import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "タップした場所にボールを追加", scale="title", anchor="middle")

# 左: 指でタップ
c.emoji("1f446", 96, 150, 84)
c.text(138, 262, "タップ", scale="heading", anchor="middle")

# 中央: 出現
c.connector(200, 176, 300, 176, label="その位置に", primary=True)

# 右: 箱の中にボールが出現して落ちる
c.sticky(340, 96, 240, 180, color="blue")
c.emoji("26ab", 396, 130, 44)
c.emoji("26ab", 470, 176, 44)
c.text(460, 256, "ボールが増える", scale="label", anchor="middle")

c.text(320, 320, "タップのたびに1個ずつ生成", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
