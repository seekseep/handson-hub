"""03章 02節「物理エンジンって何をしている？」の図解 7 枚をまとめて生成する。

実行: cd images && python3 build.py  → 同ディレクトリに 01〜07 の SVG を出力。
"""

import sys
import pathlib

sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, INK, SUBTLE, PALETTE

HERE = pathlib.Path(__file__).parent

APPLE = "1f34e"  # 🍎 落とすフルーツ
HAND = "1f590"  # 🖐 手を離す
GEAR = "2699"  # ⚙️ 物理エンジン


def dot(c, x, y, r=6, color="red"):
    c.raw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{PALETTE[color]["border"]}"/>')


def guide(c, x1, y1, x2, y2, color=SUBTLE):
    c.raw(
        f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" '
        f'stroke-width="2" stroke-dasharray="6 6"/>'
    )


def floor(c, x1, x2, y):
    c.raw(f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="16" rx="4" fill="#8d6e63"/>')


# ---------------------------------------------------------------------------
# 01 一番単純な物理エンジン（CYCLE / 2 行の繰り返し）
# ---------------------------------------------------------------------------
def fig01():
    c = Canvas(840, 420)
    c.text(420, 56, "一番単純な物理エンジン", scale="title")

    c.sticky(70, 110, 300, 150, color="blue")
    c.text(220, 160, "① 速さを更新する", scale="heading", fill="#1d4ed8")
    c.text(220, 200, "vy = vy + 重力", scale="body", font="technical")
    c.text(220, 232, "落ちるほど速くなる", scale="caption")

    c.connector(380, 185, 460, 185, primary=True)

    c.sticky(470, 110, 300, 150, color="teal")
    c.text(620, 160, "② 位置を更新する", scale="heading", fill="#0f766e")
    c.text(620, 200, "y = y + vy", scale="body", font="technical")
    c.text(620, 232, "速いほど大きく動く", scale="caption")

    # 戻りの矢印（繰り返し）
    c.raw(
        '<path d="M620 270 V 330 H 220 V 270" fill="none" stroke="#475569" '
        'stroke-width="3.5" stroke-linecap="round" marker-end="url(#aR)"/>'
    )
    c.text(420, 358, "これを 1 秒間に 60 回くり返す", scale="label", fill=INK)
    c.text(420, 392, "たった 2 行。これが物理エンジンの芯にあたる部分", scale="caption")

    c.save(HERE / "01-step-loop.svg")


# ---------------------------------------------------------------------------
# 02 問題1（出題）— 2 秒後の位置は？（VERTICALITY）
# ---------------------------------------------------------------------------
def fig02():
    c = Canvas(760, 660)
    c.sticky(40, 30, 120, 52, color="orange", rx=12)
    c.text(100, 64, "問題 1", scale="heading", fill="#c2410c")
    c.text(430, 64, "落としたフルーツは 2 秒後どこにいる？", scale="title")

    X = 250
    TOP = 150
    BOTTOM = 530

    c.emoji(HAND, X - 34, TOP - 92, 64)
    c.emoji(APPLE, X - 26, TOP - 26, 52)

    guide(c, 120, TOP, 640, TOP)
    c.text(636, TOP - 16, "y = 0 m（手を離した位置）", scale="caption", align="right")

    c.connector(X, TOP + 46, X, BOTTOM - 20, primary=True)
    c.text(X + 30, (TOP + BOTTOM) / 2 - 40, "重力", scale="heading", align="left", fill=INK)
    c.text(X + 30, (TOP + BOTTOM) / 2 - 6, "9.8 m/s²", scale="body", align="left",
           font="technical")
    c.text(X + 30, (TOP + BOTTOM) / 2 + 26, "下向きに、ずっと加速", scale="caption",
           align="left")

    guide(c, 120, BOTTOM, 640, BOTTOM)
    c.emoji(APPLE, X - 26, BOTTOM - 26, 52)
    c.text(380, BOTTOM + 62, "2 秒後  y = ？ m", scale="heading", fill="#b91c1c")

    c.text(380, 632, "空気の抵抗は考えない。式ひとつで答えが出る。", scale="caption")
    c.save(HERE / "02-fall-question.svg")


# ---------------------------------------------------------------------------
# 03 問題1（正解）— y = ½gt² と 0.5 秒ごとの軌跡
# ---------------------------------------------------------------------------
def fig03():
    c = Canvas(820, 660)
    c.sticky(40, 30, 120, 52, color="green", rx=12)
    c.text(100, 64, "正解", scale="heading", fill="#15803d")
    c.text(470, 64, "2 秒後は 19.6 m 下", scale="title")

    X = 170
    TOP = 130
    PPM = 22.0  # 1 m = 22 px

    samples = [(0.0, 0.0), (0.5, 1.225), (1.0, 4.9), (1.5, 11.025), (2.0, 19.6)]

    prev = None
    for t, m in samples:
        y = TOP + m * PPM
        if prev is not None:
            c.raw(
                f'<line x1="{X}" y1="{prev}" x2="{X}" y2="{y}" stroke="{PALETTE["red"]["border"]}" '
                f'stroke-width="2" opacity="0.35"/>'
            )
        prev = y
        dot(c, X, y, 8 if t in (0.0, 2.0) else 6)
        c.text(X + 24, y + 7, f"{t:.1f} 秒   {m:g} m", scale="body", align="left")

    floor(c, 80, 380, TOP + 19.6 * PPM + 14)
    c.text(230, TOP + 19.6 * PPM + 58, "0.5 秒ごとの間隔が広がる ＝ 加速している",
           scale="caption")

    # 右カラム: 計算式
    c.sticky(450, 120, 330, 250, color="blue")
    c.text(615, 168, "使う式", scale="heading", fill="#1d4ed8")
    c.text(615, 216, "y = ½ × g × t²", scale="title", font="technical")
    c.text(615, 266, "= ½ × 9.8 × 2²", scale="body", font="technical")
    c.text(615, 300, "= 19.6 m", scale="heading", font="technical", fill="#1d4ed8")
    c.text(615, 344, "落ちた距離", scale="caption")

    c.sticky(450, 396, 330, 180, color="purple")
    c.text(615, 444, "そのときの速さ", scale="heading", fill="#6d28d9")
    c.text(615, 492, "v = g × t", scale="title", font="technical")
    c.text(615, 536, "= 9.8 × 2 = 19.6 m/s", scale="body", font="technical")

    c.text(615, 620, "毎コマの位置も、同じ式に t を入れるだけで出せる", scale="caption")
    c.save(HERE / "03-fall-answer.svg")


# ---------------------------------------------------------------------------
# 04 問題2（出題）— バウンドしたらどこまで戻る？
# ---------------------------------------------------------------------------
def fig04():
    c = Canvas(760, 560)
    c.sticky(40, 30, 120, 52, color="orange", rx=12)
    c.text(100, 64, "問題 2", scale="heading", fill="#c2410c")
    c.text(430, 64, "床でバウンドしたら、どこまで戻る？", scale="title")

    FLOOR_Y = 430
    X = 250

    floor(c, 90, 640, FLOOR_Y)
    c.emoji(APPLE, X - 26, FLOOR_Y - 78, 52)

    c.connector(X, FLOOR_Y - 140, X, FLOOR_Y - 92, primary=True)
    c.text(X - 30, FLOOR_Y - 112, "ぶつかる直前の速さ", scale="body", align="right")
    c.text(X - 30, FLOOR_Y - 80, "19.6 m/s", scale="body", align="right",
           font="technical")

    # 跳ね返り（？）
    c.raw(
        f'<line x1="360" y1="{FLOOR_Y - 6}" x2="360" y2="200" stroke="{PALETTE["red"]["border"]}" '
        f'stroke-width="3.5" stroke-dasharray="8 7" marker-end="url(#aR)"/>'
    )
    c.text(396, 250, "どこまで上がる？", scale="heading", align="left", fill="#b91c1c")
    c.text(396, 284, "高さ = ？ m", scale="body", align="left", font="technical")

    c.sticky(70, 126, 250, 110, color="yellow")
    c.text(195, 172, "反発係数 0.5", scale="heading", fill="#b45309")
    c.text(195, 208, "＝ 速さが半分になって戻る", scale="caption")

    c.text(380, 520, "「ぶつかったあと」も、式が分かれば手で計算できる", scale="caption")
    c.save(HERE / "04-bounce-question.svg")


# ---------------------------------------------------------------------------
# 05 問題2（正解）— 落下からバウンドまでの軌跡（時間 × 高さ）
# ---------------------------------------------------------------------------
def fig05():
    c = Canvas(880, 600)
    c.sticky(40, 30, 120, 52, color="green", rx=12)
    c.text(100, 64, "正解", scale="heading", fill="#15803d")
    c.text(500, 64, "9.8 m/s で跳ね返り、4.9 m まで戻る", scale="title")

    LEFT, RIGHT = 170, 810
    BASE, TOP = 470, 150
    SEC = (RIGHT - LEFT) / 4.0  # 1 秒
    PPM = (BASE - TOP) / 19.6  # 1 m

    def px(t, h):
        return LEFT + t * SEC, BASE - h * PPM

    # 目盛り
    for t in range(5):
        x = LEFT + t * SEC
        guide(c, x, TOP - 20, x, BASE, color="#cbd5e1")
        c.text(x, BASE + 40, f"{t} 秒", scale="caption")
    for h, lab in ((19.6, "19.6 m"), (4.9, "4.9 m")):
        _, y = px(0, h)
        guide(c, LEFT - 10, y, RIGHT, y, color="#cbd5e1")
        c.text(LEFT - 20, y + 6, lab, scale="caption", align="right")

    floor(c, LEFT - 20, RIGHT, BASE)

    # 軌跡（落下 → バウンド）
    pts = []
    for i in range(0, 41):
        t = i / 10
        h = 19.6 - 4.9 * t * t if t <= 2 else 9.8 * (t - 2) - 4.9 * (t - 2) ** 2
        pts.append(px(t, max(h, 0)))
    d = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    c.raw(
        f'<polyline points="{d}" fill="none" stroke="{PALETTE["red"]["border"]}" '
        f'stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    )

    for t, h in ((0.0, 19.6), (2.0, 0.0), (3.0, 4.9), (4.0, 0.0)):
        x, y = px(t, h)
        dot(c, x, y, 8)

    x, y = px(0, 19.6)
    c.emoji(APPLE, x - 22, y - 52, 44)
    c.text(x + 30, y - 12, "手を離す", scale="body", align="left")

    x, y = px(2, 0)
    c.text(x, y + 78, "床にぶつかる（19.6 m/s）", scale="body")

    x, y = px(3, 4.9)
    c.text(x + 20, y - 18, "最高点 4.9 m", scale="heading", align="left", fill="#15803d")

    c.sticky(590, 168, 260, 96, color="blue", rx=12)
    c.text(720, 206, "跳ね返り 19.6 × 0.5 = 9.8 m/s", scale="caption")
    c.text(720, 240, "高さ = v² ÷ (2g) = 4.9 m", scale="caption")

    c.save(HERE / "05-bounce-answer.svg")


# ---------------------------------------------------------------------------
# 06 物理エンジンは数を返すだけ（何も描かない）
# ---------------------------------------------------------------------------
def fig06():
    c = Canvas(860, 460)
    c.text(430, 56, "物理エンジンは「数」しか返さない", scale="title")

    c.sticky(60, 120, 280, 220, color="purple")
    c.emoji(GEAR, 160, 160, 72)
    c.text(200, 274, "物理エンジン", scale="heading", fill="#6d28d9")
    c.text(200, 308, "Matter.js", scale="caption", font="technical")

    c.connector(350, 230, 440, 230, label="計算結果", primary=True)

    c.sticky(450, 120, 350, 220, color="gray")
    c.text(625, 166, "x = 130.0  y = 392.4", scale="body", font="technical")
    c.text(625, 200, "vx = 0.0   vy = 19.6", scale="body", font="technical")
    c.text(625, 234, "angle = 0.0", scale="body", font="technical")
    c.text(625, 290, "位置・速さ・角度の数値だけ", scale="caption")

    c.sticky(300, 372, 260, 62, color="red", rx=12)
    c.text(430, 410, "画面には何も映らない", scale="heading", fill="#b91c1c")

    c.save(HERE / "06-numbers-only.svg")


# ---------------------------------------------------------------------------
# 07 物理 ＋ Canvas ＝ 画面に見える（SOURCE-PATH-GOAL）
# ---------------------------------------------------------------------------
def fig07():
    c = Canvas(940, 420)
    c.text(470, 56, "物理エンジン ＋ Canvas ＝ 動いて見える", scale="title")

    c.sticky(50, 120, 250, 170, color="purple")
    c.emoji(GEAR, 140, 152, 56)
    c.text(175, 240, "物理エンジン", scale="heading", fill="#6d28d9")
    c.text(175, 272, "位置を計算する", scale="caption")

    c.connector(310, 205, 380, 205, label="x, y", primary=True)

    c.sticky(390, 120, 250, 170, color="teal")
    c.text(515, 176, "Canvas", scale="title", fill="#0f766e")
    c.text(515, 220, "その位置に", scale="body")
    c.text(515, 252, "絵を描き直す", scale="body")

    c.connector(650, 205, 720, 205, primary=True)

    c.sticky(730, 120, 160, 170, color="green")
    c.text(810, 190, "画面", scale="title", fill="#15803d")
    c.text(810, 234, "動いて見える", scale="caption")

    c.text(470, 344, "この橋渡しを毎コマ自動でやってくれるのが Phaser", scale="heading",
           fill=INK)
    c.text(470, 384, "だから座標計算も描き直しも、自分では書かなくていい", scale="caption")

    c.save(HERE / "07-physics-plus-canvas.svg")


if __name__ == "__main__":
    fig01()
    fig02()
    fig03()
    fig04()
    fig05()
    fig06()
    fig07()
    print("done")
