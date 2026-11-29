import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "「画面」を分けて考える", scale="title", anchor="middle")

# 3 scenes: Start -> Game -> Result  (SOURCE - PATH - GOAL)
y = 150
emoji_size = 76

# Start scene
c.emoji("1f6a9", 90, y - emoji_size // 2, emoji_size)
c.text(128, y + 62, "StartScene", scale="heading", anchor="middle")
c.text(128, y + 90, "タイトル", scale="caption", anchor="middle")

# Game scene
c.emoji("1f3ae", 282, y - emoji_size // 2, emoji_size)
c.text(320, y + 62, "GameScene", scale="heading", anchor="middle")
c.text(320, y + 90, "プレイ", scale="caption", anchor="middle")

# Result scene
c.emoji("1f3c6", 474, y - emoji_size // 2, emoji_size)
c.text(512, y + 62, "GameOverScene", scale="heading", anchor="middle")
c.text(512, y + 90, "結果", scale="caption", anchor="middle")

# connectors between scenes
c.connector(176, y, 272, y, label="スタート", primary=True)
c.connector(368, y, 464, y, label="終了", primary=True)

# loop back arrow: result -> start (もう一度)
c.connector(512, y + 138, 128, y + 138, label="もう一度", primary=False)

c.save("00-thumbnail.svg")
