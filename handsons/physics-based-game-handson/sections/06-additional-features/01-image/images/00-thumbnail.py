import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "フルーツ画像で描く", scale="title", anchor="middle")

# before: plain circle
c.emoji("26ab", 96, 150, 96)
c.text(144, 288, "ただの円", scale="label", anchor="middle")

# arrow
c.connector(210, 198, 320, 198, label="画像に", primary=True)

# after: fruits
c.emoji("1f347", 372, 118, 72)
c.emoji("1f353", 452, 118, 72)
c.emoji("1f34a", 412, 190, 72)
c.text(456, 288, "フルーツ画像", scale="label", anchor="middle")

c.save("00-thumbnail.svg")
