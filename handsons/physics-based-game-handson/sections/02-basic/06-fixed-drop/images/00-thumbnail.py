import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

# タイトル
c.text(320, 44, "X はタップ位置・Y は固定で落とす", scale="title", anchor="middle")

# 上部の固定ライン（Y=100 固定）
c.text(400, 108, "Y = 100 の固定ライン", scale="label", anchor="middle")
c.biconnector(250, 140, 570, 140)

# タップ操作（X は自由）
c.emoji("1f446", 90, 168, 44)
c.text(112, 232, "タップ", scale="label", anchor="middle")
c.text(112, 258, "X は自由", scale="caption", anchor="middle")

# 同じ X でボールを出す
c.connector(160, 168, 292, 148, label="その X で", primary=True)

# ライン上のボール
c.emoji("26ab", 318, 118, 44)

# まっすぐ落ちる
c.connector(340, 170, 340, 262, label="落ちる", primary=True)

# 箱で受ける
c.emoji("1f4e6", 316, 268, 48)

c.save("00-thumbnail.svg")
