import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "効果音を鳴らす", scale="title", anchor="middle")

# left: collision event
c.emoji("1f4a5", 90, 150, 96)
c.text(138, 272, "ぶつかる", scale="label", anchor="middle")

# middle: event trigger note
c.sticky(268, 168, 104, 60, color="yellow")
c.text(320, 198, "イベント", scale="heading", anchor="middle")

# right: sound
c.emoji("1f50a", 500, 150, 96)
c.text(548, 272, "音が鳴る", scale="label", anchor="middle")

# connectors
c.connector(196, 198, 266, 198, primary=False)
c.connector(374, 198, 496, 198, label="play", primary=True)

c.text(320, 320, "sound.play で 1 回だけ鳴らす", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
