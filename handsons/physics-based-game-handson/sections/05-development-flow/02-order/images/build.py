#!/usr/bin/env python3
"""05-development-flow/02-order レクチャーの図解 SVG を全て生成する。

各 ## セクション（まとめを除く本文4つ）に 1 枚ずつ対応:
  01-small-steps.svg            1歩ずつ、常に動く状態を保つ / VERTICALITY(階段) + SOURCE-PATH-GOAL
  02-foundation-to-application.svg  土台→応用の依存の向き / VERTICALITY + PART-WHOLE
  03-temp-then-real.svg         仮ルールで前に進み本命に差し替える / SOURCE-PATH-GOAL(差し替え)
  04-refactor-timing.svg        リファクタを挟むタイミング / BEFORE→AFTER(動作不変)
"""

import os
import pathlib
import sys

sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


def out(name):
    return os.path.join(HERE, name)


# ---------------------------------------------------------------------------
# 01 1 歩ずつ、常に動く状態を保つ — VERTICALITY(階段) + SOURCE-PATH-GOAL
# 表示→重力→箱→衝突 を階段状に積み、各段末で必ず動く(✅)。
# ---------------------------------------------------------------------------
def fig01():
    c = Canvas(980, 620)
    c.text(490, 52, "1 歩ずつ積み上げ、どの段でも必ず動く", scale="title")

    steps = [
        ("1f4fa", "表示", "green"),    # 📺
        ("1f34e", "重力", "teal"),     # 🍎 (落ちる)
        ("1f4e6", "箱", "blue"),       # 📦
        ("1f4a5", "衝突", "purple"),   # 💥
    ]
    textcol = {"green": "#15803d", "teal": "#0f766e",
               "blue": "#1d4ed8", "purple": "#6d28d9"}

    sw, sh = 190, 92          # 段の幅・高さ
    step_x = 200              # 横方向の 1 段ぶん
    base_x = 70
    base_y = 470              # 一番下の段の上端

    n = len(steps)
    prev = None
    for i, (cp, label, color) in enumerate(steps):
        x = base_x + i * step_x
        y = base_y - i * 110   # 上へ積み上がる
        c.sticky(x, y, sw, sh, color=color)
        c.emoji(cp, x + 22, y + sh / 2 - 27, 54)
        c.text(x + 118, y + 42, label, scale="heading",
               fill=textcol[color], align="left")
        c.text(x + 118, y + 72, "節末", scale="caption",
               fill=textcol[color], align="left")
        # 各段の「✅ 動く」バッジ（重ならないよう横並び）
        c.emoji("2705", x + sw - 104, y - 44, 34)  # ✅
        c.text(x + sw - 64, y - 20, "動く", scale="label",
               fill="#15803d", align="left")
        # 前の段から次の段へ「+1」矢印
        if prev is not None:
            px, py = prev
            c.connector(px + sw - 20, py + 6, x + 24, y + sh - 6,
                        label="＋1", primary=True, label_dy=-2)
        prev = (x, y)

    c.text(490, 566, "小さく足してそのつど動かせば、壊れても原因はその 1 歩の中にある",
           scale="caption")
    c.save(out("01-small-steps.svg"))


# ---------------------------------------------------------------------------
# 02 「土台 → 応用」の依存の向き — VERTICALITY + PART-WHOLE
# 下に土台、上に応用。上向き矢印で「依存の向き」。逆順だと手戻り。
# ---------------------------------------------------------------------------
def fig02():
    c = Canvas(940, 600)
    c.text(470, 52, "土台を先に、その上に応用を乗せる", scale="title")

    pairs = [
        # (土台ラベル, 応用ラベル, 色)
        ("線＋積み上がり", "線を超えたら\nGameOver", "blue"),
        ("大きさ（段階）", "同じ大きさだけ\n合体", "green"),
        ("スコア＋画面分割", "結果画面に\nスコア表示", "orange"),
    ]
    textcol = {"blue": "#1d4ed8", "green": "#15803d", "orange": "#c2410c"}

    col_w = 260
    gap = 30
    total = len(pairs) * col_w + (len(pairs) - 1) * gap
    x0 = (940 - total) / 2

    top_y = 130     # 応用ブロックの上端
    bot_y = 400     # 土台ブロックの上端
    bh = 110

    for i, (base, app, color) in enumerate(pairs):
        x = x0 + i * (col_w + gap)
        tc = textcol[color]

        # 応用（上）
        c.sticky(x, top_y, col_w, bh, color=color)
        c.text(x + col_w / 2, top_y - 14, "応用", scale="caption", fill=tc)
        for k, line in enumerate(app.split("\n")):
            c.text(x + col_w / 2, top_y + 46 + k * 30, line,
                   scale="heading", fill=tc)

        # 土台（下）
        c.sticky(x, bot_y, col_w, bh, color="gray")
        c.text(x + col_w / 2, bot_y - 14, "土台", scale="caption", fill="#475569")
        for k, line in enumerate(base.split("\n")):
            c.text(x + col_w / 2, bot_y + 64 + k * 30, line,
                   scale="heading", fill="#475569")

        # 上向き矢印（依存の向き）
        c.connector(x + col_w / 2, bot_y - 6, x + col_w / 2, top_y + bh + 6,
                    label="乗せる", primary=True, label_dy=4)

    c.emoji("2b06", 40, bot_y - 20, 40)  # ⬆️
    c.text(470, 560, "土台が先。逆順だと存在しないものを前提にして手戻りが生まれる",
           scale="caption")
    c.save(out("02-foundation-to-application.svg"))


# ---------------------------------------------------------------------------
# 03 仮のルールで前に進み、あとで本命に差し替える — SOURCE-PATH-GOAL(差し替え)
# 仮ルール(10個落としたら) →(差し替え)→ 本命ルール(線を超えたら)
# ---------------------------------------------------------------------------
def fig03():
    c = Canvas(1000, 520)
    c.text(500, 52, "仮ルールで全体をつなぎ、あとで本命に差し替える", scale="title")

    y = 250
    bw, bh = 320, 210

    # 仮ルール（左・破線＝仮）
    lx = 60
    c.sticky(lx, 145, bw, bh, color="yellow", dash="dashed")
    c.text(lx + bw / 2, 130, "STEP 1", scale="caption", fill="#b45309")
    c.emoji("1f9ea", lx + bw / 2 - 30, 180, 60)  # 🧪 仮
    c.text(lx + bw / 2, 285, "仮のルール", scale="heading", fill="#b45309")
    c.text(lx + bw / 2, 316, "10 個落としたら", scale="body", fill="#b45309")
    c.text(lx + bw / 2, 340, "ゲームオーバー", scale="body", fill="#b45309")

    # 本命ルール（右・実線）
    rx = 620
    c.sticky(rx, 145, bw, bh, color="green")
    c.text(rx + bw / 2, 130, "STEP 2", scale="caption", fill="#15803d")
    c.emoji("1f3af", rx + bw / 2 - 30, 180, 60)  # 🎯 本命
    c.text(rx + bw / 2, 285, "本命のルール", scale="heading", fill="#15803d")
    c.text(rx + bw / 2, 316, "線を超えたら", scale="body", fill="#15803d")
    c.text(rx + bw / 2, 340, "ゲームオーバー", scale="body", fill="#15803d")

    # 差し替え矢印
    c.connector(lx + bw + 8, y, rx - 8, y, label="差し替え", primary=True)

    c.text(500, 470,
           "まず仮でいいから「ゲームオーバーへ移る流れ」を通す → あとで条件だけ良くする",
           scale="caption")
    c.save(out("03-temp-then-real.svg"))


# ---------------------------------------------------------------------------
# 04 リファクタリングを挟むタイミング — BEFORE→AFTER(動作は不変)
# 散らかったコード😵 →リファクタ🧹→ すっきり😊。見た目の動きは変わらない。
# ---------------------------------------------------------------------------
def fig04():
    c = Canvas(1020, 540)
    c.text(510, 52, "動きを変えずに、コードを整える時間を挟む", scale="title")

    y = 300
    bw, bh = 300, 220

    # BEFORE: 散らかったコード
    lx = 60
    c.sticky(lx, 150, bw, bh, color="red")
    c.text(lx + bw / 2, 138, "BEFORE", scale="caption", fill="#b91c1c")
    c.emoji("1f635", lx + bw / 2 - 34, 185, 68)  # 😵
    c.text(lx + bw / 2, 300, "散らかったコード", scale="heading", fill="#b91c1c")
    c.text(lx + bw / 2, 332, "どこに何を書くか", scale="body", fill="#b91c1c")
    c.text(lx + bw / 2, 356, "分からない", scale="body", fill="#b91c1c")

    # 中央: リファクタ
    mx = 510
    c.emoji("1f9f9", mx - 34, 205, 68)  # 🧹
    c.text(mx, 300, "リファクタ", scale="heading", fill="#6d28d9")
    c.text(mx, 332, "動きは変えず", scale="body", fill="#6d28d9")
    c.text(mx, 356, "整えるだけ", scale="body", fill="#6d28d9")

    # AFTER: すっきり
    rx = 660
    c.sticky(rx, 150, bw, bh, color="green")
    c.text(rx + bw / 2, 138, "AFTER", scale="caption", fill="#15803d")
    c.emoji("1f60a", rx + bw / 2 - 34, 185, 68)  # 😊
    c.text(rx + bw / 2, 300, "すっきり", scale="heading", fill="#15803d")
    c.text(rx + bw / 2, 332, "次の機能を", scale="body", fill="#15803d")
    c.text(rx + bw / 2, 356, "足しやすい", scale="body", fill="#15803d")

    # 矢印（BEFORE→中央→AFTER）
    c.connector(lx + bw + 6, y, mx - 78, y, primary=True)
    c.connector(mx + 78, y, rx - 6, y, primary=True)

    # 動作は不変であることを示す帯
    c.text(510, 470, "画面の見た目・遊び方は同じまま。中身の置き場所だけ良くする",
           scale="caption")
    c.save(out("04-refactor-timing.svg"))


if __name__ == "__main__":
    fig01()
    fig02()
    fig03()
    fig04()
    print("done")
