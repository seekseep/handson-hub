import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "手戻りの少ない順番", scale="title", anchor="middle")

# 土台から順に積み上げる 1→2→3 の階段
# 各段: 左下から右上へ上がる
steps = [
    (60, 250, "green", "1", "土台"),
    (215, 195, "teal", "2", "積み上げ"),
    (370, 140, "blue", "3", "応用"),
]

bw, bh = 130, 66
for x, y, col, num, label in steps:
    c.sticky(x, y, bw, bh, color=col)
    c.text(x + 26, y + bh / 2 + 8, num, scale="heading", anchor="middle")
    c.text(x + 78, y + bh / 2 + 7, label, scale="label", anchor="middle")

# 段同士を上向きの矢印でつなぐ
c.connector(190, 250, 215, 217, primary=True)
c.connector(345, 195, 370, 162, primary=True)

# ゴール: 右上のトロフィー
c.emoji("1f3c6", 520, 120, 64)
c.text(552, 205, "完成", scale="label", anchor="middle")
c.connector(500, 150, 518, 150, primary=True)

# 注記
c.text(320, 320, "各段の終わりで必ず動く。壊れてもその1歩の中に原因がある", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
