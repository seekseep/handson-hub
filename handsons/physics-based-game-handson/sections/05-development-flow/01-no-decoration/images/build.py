"""05-development-flow/01-no-decoration の図を生成する。

実行: python3 build.py
生成物:
  01-logic-vs-look.svg       — 動く仕組みと見た目を分ける（SPLITTING）
  02-decoration-last.svg     — 装飾は最後に乗せる（VERTICALITY / PART-WHOLE）
  03-efficiency-vs-motivation.svg — きれいさ と 続けたくなる（BALANCE）
"""

import sys
import pathlib

sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

HERE = pathlib.Path(__file__).parent


# ---------------------------------------------------------------------------
# 01 動く仕組みと見た目を分ける（SPLITTING）
#   中央の「合体して育つ仕組み」が、左の灰色の円でも右のフルーツ画像でも
#   まったく同じに動く。見た目に左右されない。
# ---------------------------------------------------------------------------
def fig01():
    c = Canvas(900, 480)

    c.text(450, 48, "同じ「動く仕組み」を、違う「見た目」で動かす", scale="heading")

    # 中央: 動く仕組み（六角形＝処理単位）
    c.node(450, 150, "合体して育つ仕組み", emoji_cp="2699",
           shape="hexagon", color="purple", w=280, h=130)

    # 分岐して同じ動きを2つの見た目で
    c.connector(360, 205, 235, 300, label="灰色でも", primary=True)
    c.connector(540, 205, 665, 300, label="画像でも", primary=True)

    # 左: 灰色の円 / 右: フルーツ画像
    c.node(215, 340, "灰色の円", emoji_cp="26aa")
    c.node(685, 340, "フルーツ画像", emoji_cp="1f34e")

    # どちらも同じ動き
    c.text(450, 355, "＝", scale="display")
    c.text(450, 430, "見た目が違っても 動きはまったく同じ", scale="label",
           fill="#6d28d9")

    c.save(HERE / "01-logic-vs-look.svg")


# ---------------------------------------------------------------------------
# 02 装飾は最後に乗せる（VERTICALITY / PART-WHOLE）
#   下に土台（動く仕組み）を固め、その上に画像・効果音がきれいに乗る。
# ---------------------------------------------------------------------------
def fig02():
    c = Canvas(860, 500)

    c.text(430, 48, "先に土台を固める → 装飾はその上にきれいに乗る", scale="heading")

    # 上段の装飾ブロック（②）
    c.emoji("1f34e", 210, 150, 56)
    c.sticky(180, 140, 220, 90, color="blue")
    c.text(305, 178, "画像", scale="heading", fill="#1d4ed8")
    c.text(305, 208, "spawnBall を数行変更", scale="caption", fill="#1d4ed8")

    c.emoji("1f50a", 505, 150, 56)
    c.sticky(475, 140, 220, 90, color="orange")
    c.text(600, 178, "効果音", scale="heading", fill="#c2410c")
    c.text(600, 208, "鳴らす場所に 1 行足す", scale="caption", fill="#c2410c")

    c.text(120, 180, "②", scale="heading", fill="#475569")
    c.text(120, 205, "装飾", scale="label", fill="#475569")

    # 乗る矢印
    c.connector(305, 235, 305, 300, primary=True)
    c.connector(600, 235, 600, 300, primary=True)

    # 下段の土台ブロック（①）
    c.emoji("2699", 175, 335, 60)
    c.sticky(150, 310, 560, 110, color="teal")
    c.text(470, 355, "動く仕組み（土台）", scale="title", fill="#0f766e")
    c.text(470, 390, "合体して育つロジック・当たり判定・ゲームの流れ", scale="caption",
           fill="#0f766e")

    c.text(120, 350, "①", scale="heading", fill="#475569")
    c.text(120, 375, "土台", scale="label", fill="#475569")

    c.text(430, 465, "土台が先に固まっているから、装飾は数行で乗る", scale="label",
           fill="#0f766e")

    c.save(HERE / "02-decoration-last.svg")


# ---------------------------------------------------------------------------
# 03 きれいさ と 続けたくなる（BALANCE）
#   天秤。左=効率（装飾は後回しが合理的）、右=やる気（手応え・楽しさ）。両立。
# ---------------------------------------------------------------------------
def fig03():
    c = Canvas(880, 480)

    c.text(440, 48, "「効率」と「やる気」は両立させるもの", scale="heading")

    # 天秤
    c.emoji("2696", 395, 95, 90)

    # 支点から左右の皿へ吊る
    c.connector(410, 165, 220, 265, primary=True)
    c.connector(470, 165, 660, 265, primary=True)

    # 左の皿: 効率
    c.emoji("1f4ca", 190, 300, 60)
    c.sticky(95, 285, 250, 130, color="blue")
    c.text(220, 350, "効率", scale="title", fill="#1d4ed8")
    c.text(220, 385, "装飾は後回しが合理的", scale="caption", fill="#1d4ed8")

    # 右の皿: やる気
    c.emoji("1f525", 630, 300, 60)
    c.sticky(535, 285, 250, 130, color="pink")
    c.text(660, 350, "やる気", scale="title", fill="#be185d")
    c.text(660, 385, "手応え・楽しさが続く力", scale="caption", fill="#be185d")

    c.text(440, 455, "仕組みを優先しつつ、しんどければ装飾を先に足して気分を上げる",
           scale="label", fill="#475569")

    c.save(HERE / "03-efficiency-vs-motivation.svg")


if __name__ == "__main__":
    fig01()
    fig02()
    fig03()
    print("done")
