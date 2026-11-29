import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "スタート画面を用意する", scale="title", anchor="middle")

# Start screen frame
c.sticky(70, 100, 200, 200, color="orange")
c.text(170, 130, "スタート画面", scale="label", anchor="middle")
c.emoji("25b6", 130, 175, 48)  # ▶️ play
c.text(200, 205, "START", scale="heading", anchor="middle")

# Game screen frame
c.sticky(370, 100, 200, 200, color="green")
c.text(470, 130, "ゲーム画面", scale="label", anchor="middle")
c.emoji("1f3ae", 446, 165, 48)  # 🎮

# transition arrow
c.connector(280, 200, 360, 200, label="押すと遷移", primary=True)

c.text(320, 330, "画面(シーン)を2つに分ける", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
