import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

# タイトル
c.text(320, 44, "これから作るもの", scale="title", anchor="middle")

# 左: 果物が落ちて溜まる箱
c.sticky(56, 96, 236, 210, color="blue")
c.text(150, 122, "箱に落とす", scale="label", anchor="middle")
c.emoji("2b07", 210, 108, 30)   # ⬇️（落とすイメージ）
c.emoji("1f347", 84, 156, 44)   # 🍇
c.emoji("1f353", 150, 220, 44)  # 🍓
c.emoji("1f34a", 214, 156, 44)  # 🍊
c.emoji("1f347", 208, 246, 44)  # 🍇

# 中央: 合体ルール
c.connector(300, 200, 356, 200, label="合体", primary=True)

# 右: 同じもの同士が合体して大きくなる
c.emoji("1f347", 372, 128, 40)  # 🍇
c.text(408, 176, "＋", scale="heading", anchor="middle")
c.emoji("1f347", 372, 188, 40)  # 🍇
c.emoji("1f349", 470, 140, 76)  # 🍉（合体後）
c.connector(430, 168, 466, 168, primary=False)
c.text(508, 234, "大きく育つ", scale="label", anchor="middle")

# ゲーム感
c.emoji("1f3ae", 470, 250, 44)  # 🎮
c.text(320, 336, "スイカゲーム風の物理パズルを作る", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
