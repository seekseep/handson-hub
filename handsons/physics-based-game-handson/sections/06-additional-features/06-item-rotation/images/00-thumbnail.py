import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "フルーツをゆっくり回転させる", scale="title", anchor="middle")

# 左: 1つのフルーツに時計回りのトルクが入り続ける
c.emoji("1f34e", 122, 148, 56)
# 時計回りの円弧矢印（-120° → 170° を時計回りに。marker-end で先端に矢じり）
c.raw('<path d="M124 130 A52 52 0 1 1 99 184" fill="none" stroke="#334155" '
      'stroke-width="3.5" stroke-linecap="round" marker-end="url(#aR)"/>')
c.text(150, 262, "ゆっくり回し続ける", scale="label", anchor="middle")
c.text(150, 288, "（時計回り）", scale="caption", anchor="middle")

# 右: 箱の中の山がじわじわ混ざる
c.sticky(380, 96, 190, 170, color="teal")
c.emoji("1f352", 404, 190, 40)
c.emoji("1f353", 452, 196, 40)
c.emoji("1f347", 500, 188, 40)
c.emoji("1f34a", 428, 142, 48)
c.emoji("1f34e", 486, 138, 48)
c.text(475, 288, "山がじわじわ混ざる", scale="label", anchor="middle")

# コネクタ（回す力 → 盤面の変化）
c.connector(212, 175, 372, 175, primary=True)

c.text(320, 332, "待つと同じ段階どうしが寄って合体することがある", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
