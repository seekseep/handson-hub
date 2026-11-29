import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "Canvas は 1 枚に描く板", scale="title", anchor="middle")

# Left panel: DOM = separate parts (heavy)
c.sticky(52, 96, 236, 196, color="gray")
c.text(170, 130, "DOM", scale="heading", anchor="middle")
# three separate boxes = parts pile up
c.emoji("1f4e6", 90, 162, 40)
c.emoji("1f4e6", 150, 162, 40)
c.emoji("1f4e6", 210, 162, 40)
c.text(170, 236, "部品が増えて重い", scale="caption", anchor="middle")

# Right panel: Canvas = one board, many shapes drawn on it (light)
c.sticky(352, 96, 236, 196, color="teal")
c.text(470, 130, "Canvas", scale="heading", anchor="middle")
# many shapes on one board = one picture
c.emoji("1f535", 386, 160, 30)
c.emoji("1f34e", 430, 156, 32)
c.emoji("26ab", 478, 168, 28)
c.emoji("1f535", 418, 190, 26)
c.emoji("26ab", 462, 194, 24)
c.text(470, 236, "1 枚の絵で軽い", scale="caption", anchor="middle")

# center comparison
c.text(320, 200, "VS", scale="heading", anchor="middle")

c.save("00-thumbnail.svg")
