"""03-scene-design レクチャーの図解 4 枚を生成する。

1. 01-screen-flow.svg     — ゲームの流れ（タイトル→プレイ→結果→…循環）SOURCE-PATH-GOAL + CYCLE
2. 02-screen-examples.svg — プレイ以外に必要な画面の例 CENTER-PERIPHERY
3. 03-three-scenes.svg    — 画面ごとに 3 シーンへ分割 SPLITTING
4. 04-ui-boundary.svg     — UI = 人とプログラムの境目 CONTACT/LINK
"""

import sys
import pathlib

sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

HERE = pathlib.Path(__file__).resolve().parent


# ---------------------------------------------------------------------------
# 1. 画面の流れ（SOURCE-PATH-GOAL + CYCLE）
# ---------------------------------------------------------------------------
def fig01():
    c = Canvas(1020, 480)
    c.text(510, 48, "ゲームの流れ ― プレイはこの一部にすぎない",
           scale="heading", fill="#0f172a")

    # 3 画面を横並び
    screens = [
        (60,  "タイトル画面", "1f3c1", "blue"),   # 🏁
        (390, "プレイ画面",   "1f3ae", "green"),  # 🎮
        (720, "結果画面",     "1f3c6", "orange"), # 🏆
    ]
    for x, label, cp, color in screens:
        c.sticky(x, 110, 240, 180, color=color)
        cx = x + 120
        c.emoji(cp, cx - 40, 140, 80)
        c.text(cx, 258, label, scale="heading",
               fill={"blue": "#1d4ed8", "green": "#15803d", "orange": "#c2410c"}[color])

    # 往路の矢印
    c.connector(300, 200, 388, 200, label="スタート", primary=True)
    c.connector(630, 200, 718, 200, label="終了", primary=True)

    # 循環（結果 → タイトルへ戻る）
    c.connector(840, 300, 180, 300, label="もう一度", primary=False, curve=120)

    print(c.save(HERE / "01-screen-flow.svg"))


# ---------------------------------------------------------------------------
# 2. 必要になる画面の例（CENTER-PERIPHERY）
# ---------------------------------------------------------------------------
def fig02():
    c = Canvas(940, 660)
    c.text(470, 46, "プレイ画面は、たくさんある画面の一つ",
           scale="heading", fill="#0f172a")

    cx, cy = 470, 350

    # 周辺の画面（中心へ薄いコネクタ）
    peripherals = [
        (470, 130, "タイトル", "1f3c1", "blue"),
        (170, 260, "結果",     "1f3c6", "orange"),
        (770, 260, "設定",     "2699",  "purple"),
        (210, 500, "説明",     "1f4d6", "teal"),
        (730, 500, "ポーズ",   "23f8",  "pink"),
    ]
    for px, py, label, cp, color in peripherals:
        c.connector(cx, cy, px, py, primary=False)

    # 中央：プレイ画面（主役）
    c.sticky(cx - 130, cy - 95, 260, 190, color="green")
    c.emoji("1f3ae", cx - 45, cy - 68, 90)
    c.text(cx, cy + 58, "プレイ画面", scale="title", fill="#15803d")

    # 周辺ノードを上に重ねて描く
    for px, py, label, cp, color in peripherals:
        c.node(px, py, label, emoji_cp=cp, color=color, w=120, h=96)

    print(c.save(HERE / "02-screen-examples.svg"))


# ---------------------------------------------------------------------------
# 3. 3 つのシーンへ分割（SPLITTING）
# ---------------------------------------------------------------------------
def fig03():
    c = Canvas(1120, 640)
    c.text(560, 44, "1 つの塊を、画面ごとの「シーン」に分ける",
           scale="heading", fill="#0f172a")

    # 上：ぜんぶ 1 か所に書くと大変
    c.sticky(420, 74, 280, 74, color="gray")
    c.emoji("1f4e6", 452, 84, 52)
    c.text(575, 118, "ぜんぶ 1 か所に書く", scale="label", fill="#475569")

    # 分割：3 シーンへ
    scenes = [
        (40,  "StartScene", "green",  "1f3c1",
         ["タイトル", "スタートボタン"]),
        (400, "GameScene",  "blue",   "1f3ae",
         ["箱を出す", "落とす", "合体させる", "スコア", "GameOver 判定"]),
        (760, "GameOverScene", "orange", "1f3c6",
         ["結果表示", "スタートへ戻る"]),
    ]
    txt = {"green": "#15803d", "blue": "#1d4ed8", "orange": "#c2410c"}
    for x, name, color, cp, roles in scenes:
        cx = x + 160
        # 分割の矢印
        c.connector(560, 152, cx, 218, primary=True)
        # シーンの箱
        c.sticky(x, 226, 320, 360, color=color)
        c.emoji(cp, x + 24, 248, 46)
        c.text(x + 84, 280, name, scale="heading", fill=txt[color], align="left")
        c.raw(f'<line x1="{x+24}" y1="304" x2="{x+296}" y2="304" '
              f'stroke="{txt[color]}" stroke-width="1.5" stroke-dasharray="4 5"/>')
        c.bullets(x + 30, 344, roles, scale="body", gap=42, fill=txt[color])

    print(c.save(HERE / "03-three-scenes.svg"))


# ---------------------------------------------------------------------------
# 4. UI = 人とプログラムの境目（CONTACT / LINK）
# ---------------------------------------------------------------------------
def fig04():
    c = Canvas(1020, 480)
    c.text(510, 46, "UI ＝ 人とプログラムが、やりとりする境目",
           scale="heading", fill="#0f172a")

    # 左：人
    c.emoji("1f9d1", 90, 190, 100)   # 🧑
    c.text(140, 320, "人", scale="title", fill="#0f172a")

    # 右：プログラム
    c.emoji("1f4bb", 830, 190, 100)  # 💻
    c.text(880, 320, "プログラム", scale="title", fill="#0f172a")

    # 中央：UI の境界層
    c.sticky(390, 110, 240, 250, color="teal")
    c.text(510, 148, "UI", scale="title", fill="#0f766e")
    c.bullets(430, 196, ["ボタン", "文字", "スコア表示"],
              scale="heading", gap=44, fill="#0f766e")
    c.text(510, 336, "見る・触れるもの全部", scale="caption", fill="#0f766e")

    # 往復（人 ↔ UI ↔ プログラム）
    c.biconnector(200, 230, 388, 230, primary=True)
    c.biconnector(632, 230, 820, 230, primary=True)

    print(c.save(HERE / "04-ui-boundary.svg"))


if __name__ == "__main__":
    fig01()
    fig02()
    fig03()
    fig04()
