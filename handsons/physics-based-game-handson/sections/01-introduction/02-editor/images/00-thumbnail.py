import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "エディタでコードを書く", scale="title", anchor="middle")

# エディタ（VS Code）
c.emoji("1f4bb", 70, 150, 96)
c.text(118, 268, "エディタ", scale="heading", anchor="middle")

# ファイル（main.js）
c.emoji("1f4c4", 292, 156, 84)
c.text(334, 262, "main.js", scale="heading", anchor="middle")

# ブラウザでプレビュー
c.emoji("1f310", 500, 156, 84)
c.text(542, 262, "プレビュー", scale="heading", anchor="middle")

# コネクタ
c.connector(180, 200, 288, 200, label="書く", primary=True)
c.connector(384, 200, 496, 200, label="Live Server", primary=False)

c.text(320, 322, "書いて保存すると、すぐブラウザで確認できる", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
