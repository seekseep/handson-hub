import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "線を超えるとゲームオーバー", scale="title", anchor="middle")

# 積み上がったボールを入れる箱
c.sticky(70, 96, 240, 224, color="gray")

# ゲームオーバーライン（赤い線）
c.sticky(70, 172, 240, 8, color="red", rx=4)
c.text(84, 162, "ライン", scale="caption", anchor="start", fill="#d33")

# 底に積み上がったボール
c.emoji("26ab", 96, 250, 48)
c.emoji("26ab", 148, 250, 48)
c.emoji("26ab", 200, 250, 48)
c.emoji("26ab", 122, 202, 48)

# 線を超えてしまったボール（線の上へ突き出す = 上向き矢印で表現）
c.emoji("26ab", 148, 116, 48)
c.connector(172, 200, 172, 150, primary=True)

# 超過を示すラベル
c.text(230, 128, "超えた!", scale="label", anchor="start", fill="#d33")

# ゲームオーバー
c.connector(316, 200, 400, 200, label="超過が続くと", primary=True)
c.emoji("274c", 430, 150, 96)
c.text(478, 268, "ゲームオーバー", scale="heading", anchor="middle")

c.save("00-thumbnail.svg")
