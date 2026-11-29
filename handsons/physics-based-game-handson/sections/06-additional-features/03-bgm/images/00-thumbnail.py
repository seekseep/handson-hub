import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "BGM をループ再生", scale="title", anchor="middle")

# 左: ゲーム画面
c.node(150, 190, "ゲーム画面", emoji_cp="1f3ae", color="blue")

# 右: BGM がぐるぐるループ（三角の循環）
top = (450, 130)      # 🎵 上
br = (508, 240)       # 🎶 右下
bl = (392, 240)       # 🔊 左下
c.emoji("1f3b5", top[0] - 28, top[1] - 28, 56)
c.emoji("1f3b6", br[0] - 28, br[1] - 28, 56)
c.emoji("1f50a", bl[0] - 28, bl[1] - 28, 56)

# 時計回りの循環矢印
c.connector(top[0] + 22, top[1] + 18, br[0] + 4, br[1] - 30, primary=True)
c.connector(br[0] - 30, br[1] + 8, bl[0] + 30, bl[1] + 8, primary=True)
c.connector(bl[0] - 4, bl[1] - 30, top[0] - 22, top[1] + 18, primary=True)

c.text(450, 300, "ずっとループ再生", scale="label", anchor="middle")

# ゲーム画面 → BGM
c.connector(232, 190, 360, 190, primary=True, label="流す")

c.text(320, 336, "画面を抜けたら stop() で止める", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
