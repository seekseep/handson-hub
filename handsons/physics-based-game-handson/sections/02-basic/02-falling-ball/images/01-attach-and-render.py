import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(840, 495)

# ============ ① 見た目と物理をくっつける（LINK / CONTACT）============
c.text(40, 46, "① this.matter.add.gameObject(ball, { shape }) でくっつける",
       scale="heading", align="left")

# 見た目の円（circle）— 黒っぽい塗り
c.ellipse(150, 150, 52, 52, color="gray")
c.emoji("26ab", 124, 124, 52)  # ⚫ 見た目
c.text(150, 240, "見た目の円", scale="label")
c.text(150, 262, "circle", scale="caption")

c.text(300, 158, "＋", scale="title", align="center")

# 物理の体（shape）— 破線の当たり判定
c.ellipse(450, 150, 52, 52, color="blue", dash="dashed")
c.text(450, 158, "shape", scale="label", fill="#1d4ed8")
c.text(450, 240, "物理の体（当たり判定）", scale="label")
c.text(450, 262, "type: 'circle', radius", scale="caption")

c.connector(520, 150, 655, 150, label="くっつく", primary=True)

# 一体になったボール（見た目＝当たり判定がぴったり重なる）
c.ellipse(740, 150, 52, 52, color="gray")
c.ellipse(740, 150, 52, 52, color="blue", dash="dashed")
c.emoji("26ab", 714, 124, 52)
c.text(740, 240, "物理ボディ付きの", scale="label")
c.text(740, 262, "ボール", scale="label")

# ============ ② 毎フレーム、位置が計算され描画される（CYCLE）============
c.text(40, 345, "② 以降は毎フレーム、位置が自動で更新される",
       scale="heading", align="left")

c.node(210, 398, "Matter", emoji_cp="2699", color="teal", w=150, h=90)
c.text(210, 474, "位置を計算する", scale="caption")

c.node(630, 398, "Phaser", emoji_cp="1f3ae", color="purple", w=150, h=90)
c.text(630, 474, "その位置に円を描く", scale="caption")

c.connector(300, 386, 540, 386, label="座標を渡す", primary=True)
c.connector(540, 413, 300, 413, label="毎フレーム繰り返し", primary=False)

out = "/private/tmp/claude-501/-Users-seekseep-Development-github-com-seekseep-physics-based-game-handson/d727e0ce-7724-40ef-93d7-085bdf0e744a/scratchpad/falling-ball-fig.svg"
print(c.save(out))
