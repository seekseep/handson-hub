import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

# タイトル
c.text(320, 44, "ボールが箱にぶつかって止まる", scale="title", anchor="middle")

# 箱(U字: 左壁・右壁・床) = isStatic の当たり判定
c.sticky(198, 182, 20, 116, color="gray")   # 左壁
c.sticky(422, 182, 20, 116, color="gray")   # 右壁
c.sticky(198, 286, 244, 18, color="gray")   # 床

# 落下の矢印
c.connector(320, 152, 320, 226, label="落ちる", primary=True)

# 衝突
c.emoji("1f4a5", 282, 230, 76)   # 💥 箱の床で衝突

# ボール(落下中)
c.emoji("26ab", 292, 86, 56)     # ⚫

# ラベル
c.text(486, 270, "床で止まる", scale="label", anchor="start")
c.text(320, 334, "isStatic の壁と床が受け止める", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
