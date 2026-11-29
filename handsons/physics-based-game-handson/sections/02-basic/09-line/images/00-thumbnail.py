import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "箱の上に境界の線を引く", scale="title", anchor="middle")

# 箱（枠）
c.sticky(210, 150, 220, 150, color="gray")

# 箱の中のボール
c.emoji("1f535", 250, 235, 40)
c.emoji("1f534", 300, 235, 40)
c.emoji("1f7e2", 350, 235, 40)

# 赤い境界線（箱の上端付近）
c.sticky(210, 198, 220, 5, color="red")
c.text(320, 184, "境界ライン", scale="label", anchor="middle")

# 注記ラベル
c.text(320, 330, "あとで「超えたら負け」の判定に使う線", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
