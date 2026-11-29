import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "スコアを結果画面に表示する", scale="title", anchor="middle")

# ゲームシーン
c.sticky(70, 120, 190, 150, color="blue")
c.emoji("1f3ae", 140, 150, 50)
c.text(165, 240, "ゲーム", scale="heading", anchor="middle")

# 受け渡し矢印(スコアを渡す)
c.connector(270, 195, 380, 195, label="score を渡す", primary=True)

# リザルト画面
c.sticky(380, 120, 190, 150, color="orange")
c.emoji("1f3c6", 415, 145, 44)
c.emoji("1f522", 475, 145, 44)
c.text(475, 240, "スコア: N", scale="heading", anchor="middle")

c.text(320, 305, "シーンからシーンへ値を渡す", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
