import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

# タイトル
c.text(320, 44, "物理エンジンって何をしている？", scale="title", anchor="middle")

# 3要素を横に並べる: 物理エンジン → 座標(数) → 画面
# 左: 物理エンジン(計算)
c.emoji("2699", 78, 150, 72)
c.text(114, 246, "物理エンジン", scale="heading", anchor="middle")
c.text(114, 274, "位置を計算する", scale="caption", anchor="middle")

# 中央: 座標(数)の付箋
c.sticky(268, 150, 104, 84, color="blue")
c.emoji("1f522", 296, 158, 40)
c.text(320, 216, "座標(数)", scale="label", anchor="middle")

# 右: Canvas + 画面
c.emoji("1f4bb", 500, 150, 72)
c.text(536, 246, "Canvas", scale="heading", anchor="middle")
c.text(536, 274, "その位置に描く", scale="caption", anchor="middle")

# コネクタ
c.connector(158, 186, 262, 186, label="計算", primary=True)
c.connector(378, 186, 490, 186, label="渡して描画", primary=True)

# 下部の注記
c.text(320, 330, "計算した数を Canvas に渡して、はじめて画面に見える", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
print("saved")
