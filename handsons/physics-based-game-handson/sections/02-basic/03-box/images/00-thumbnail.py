import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

# タイトル
c.text(320, 44, "箱を用意する", scale="title", anchor="middle")

# --- 箱（左右の壁＋床でコの字） ---
# 左の壁（赤）
c.sticky(300, 168, 22, 118, color="red", rx=4)
# 右の壁（緑）
c.sticky(452, 168, 22, 118, color="green", rx=4)
# 床（青）
c.sticky(300, 286, 174, 22, color="blue", rx=4)

# --- 落ちてくるボール ---
c.emoji("26ab", 361, 90, 52)
c.connector(387, 148, 387, 244, label="落下", primary=True)

# 左のラベル
c.text(150, 210, "壁＋床", scale="heading", anchor="middle")
c.text(150, 240, "＝箱", scale="heading", anchor="middle")

# 注記
c.text(320, 338, "見た目だけ・まだ当たり判定なし（すり抜ける）", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
