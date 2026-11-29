import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "ブラウザで開いて動かす", scale="title", anchor="middle")

# index.html file
c.emoji("1f4c4", 70, 150, 84)
c.text(112, 258, "index.html", scale="label", anchor="middle")

# browser
c.emoji("1f310", 278, 145, 92)
c.text(324, 258, "ブラウザ", scale="heading", anchor="middle")

# game running
c.emoji("1f3ae", 490, 150, 84)
c.text(532, 258, "ゲームが動く", scale="label", anchor="middle")

# connectors
c.connector(168, 192, 268, 192, label="開く", primary=True)
c.connector(382, 192, 482, 192, label="表示", primary=True)

c.text(320, 314, "F12 の Console でメッセージを確認", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
