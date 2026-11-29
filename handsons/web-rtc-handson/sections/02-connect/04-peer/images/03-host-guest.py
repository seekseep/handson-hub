# 03-host-guest.svg
# スキーマ: SOURCE-PATH-GOAL（呼び出し）+ BALANCE（open からは対等）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 380)

c.text(450, 46, "役割が違うのは、つながるまで", scale="xl")
c.node(160, 150, "ホスト", emoji_cp="1f3e0")
c.text(160, 222, "new Peer('ピア ID')", scale="sm", font="technical")
c.text(160, 246, "名乗って待つ", scale="sm")
c.node(740, 150, "ゲスト", emoji_cp="1f6b6")
c.text(740, 222, "new Peer()", scale="sm", font="technical")
c.text(740, 246, "名乗らず呼び出す", scale="sm")
c.link((650, 130), (250, 130), label="peer.connect('ピア ID')", label_scale="sm")
c.raw('<line x1="60" y1="288" x2="840" y2="288" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>')
c.text(450, 320, "conn.on('open') から先は、どちらも同じ ready() を通る", scale="md")
c.link((250, 348), (650, 348), both=True, primary=False)

c.save("03-host-guest.svg")
