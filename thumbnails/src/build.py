"""ハンズオンのサムネイルを genfig（seekseep/genfig-skill）で作る。

  cd thumbnails/src
  GENFIG_DIR=~/.claude/skills/genfig python3 build.py          # 全部
  GENFIG_DIR=~/.claude/skills/genfig python3 build.py <slug>   # 1 本だけ

<slug>.svg をこのディレクトリに書き出す。サイトで使う ../<slug>.jpg（1200x675）は
render.mjs で SVG から書き出す。

1 枚 = ハンズオンで「何が何になるか」を 2〜3 個の絵文字と矢印で表した図。
"""

import os
import pathlib
import sys

sys.path.insert(0, os.path.expanduser(os.environ.get("GENFIG_DIR", "~/.claude/skills/genfig")))
from genfig import Canvas  # noqa: E402
from genfig.tokens import PALETTE  # noqa: E402

W, H = 640, 360

# カテゴリ → 背景の色相（hub の CATEGORIES に近いもの）
COLORS = {"ai": "purple", "web": "blue", "backend": "teal", "security": "red",
          "infra": "orange", "game": "pink", "office": "green"}

AI = ("1f916", "AI のコード")

# slug: (カテゴリ, [(絵文字, ラベル), ...], [矢印のラベル, ...], 形)
#   形 "chain" = 左から右へ順に、"fan" = 左の 1 つから右の 2 つへ分かれる、"pair" = 2 つを双方向で
SPECS = {
    "ai-adoption-handson": ("ai", [("1f464", "あなた"), ("1f916", "AI エージェント"), ("1f4c5", "シフト表")], ["頼む", "作る"], "chain"),
    "ai-drawing-handson": ("ai", [("1f3a8", "お絵描き"), ("1f916", "AI"), ("1f4af", "採点")], ["送る", "返す"], "chain"),
    "ai-webapp-security-handson-2026": ("security", [("26a0", "攻撃"), ("1f512", "守り"), ("1f310", "Web アプリ")], ["防ぐ", None], "chain"),
    "cloudflare-introduction-handson": ("infra", [("1f4bb", "開発 PC"), ("2601", "Cloudflare"), ("1f310", "公開")], ["デプロイ", "配信"], "chain"),
    "cognito-entra-id-emulation-handson": ("security", [("1f464", "ユーザー"), ("1f3e2", "Entra ID"), ("1f511", "Cognito")], ["ログイン", "連携"], "chain"),
    "excel-and-vba-handson": ("office", [("1f4ca", "Excel"), ("2699", "マクロ"), ("2705", "自動化")], ["書く", "動く"], "chain"),
    "nestjs-cognito-auth-handson": ("security", [("1f464", "ユーザー"), ("1f511", "トークン"), ("1f4dd", "メモ API")], ["サインイン", "検証"], "chain"),
    "nestjs-rest-api-handson": ("backend", [("1f4dc", "OpenAPI"), ("2699", "NestJS"), ("1f5c4", "SQLite")], ["設計", "保存"], "chain"),
    "nestjs-testing-handson": ("backend", [("1f9ea", "テスト"), ("2699", "メモ API"), ("2705", "合格")], ["確かめる", None], "chain"),
    "openapi-design-doc-handson": ("backend", [("1f4dc", "OpenAPI"), ("1f4ca", "詳細設計書"), ("1f9e9", "TypeScript の型")], [None, None], "fan"),
    "physics-based-game-handson": ("game", [("1f352", "落とす"), ("1f351", "ぶつかる"), ("1f349", "合体")], [None, None], "chain"),
    "slingshot-game-handson": ("game", [("1f579", "発射"), ("1f3b1", "玉"), ("1f3af", "当たり")], ["はじく", "跳ねる"], "chain"),
    "url-generator-handson": ("web", [("1f4dd", "入力"), ("1f517", "URL"), ("1f50d", "検索")], ["組み立て", "開く"], "chain"),
    "web-rtc-handson": ("web", [("1f4bb", "端末 A"), ("1f4f1", "端末 B")], ["いっしょに描く"], "pair"),
    "webapp-handson-2025": ("web", [("1f310", "React"), ("1f5a5", "Express")], ["リクエスト", "レスポンス"], "cycle"),
    "auto-ordering-vba-handson": ("office", [("1f48a", "在庫"), AI, ("1f4cb", "発注")], [None, None], "chain"),
    "budget-purchase-vba-handson": ("office", [("1f6d2", "候補"), AI, ("1f4b0", "予算内")], [None, None], "chain"),
    "customer-dedup-vba-handson": ("office", [("1f465", "重複"), AI, ("1f464", "1 件に")], [None, None], "chain"),
    "delivery-route-vba-handson": ("office", [("1f4cd", "配送先"), AI, ("1f69a", "ルート")], [None, None], "chain"),
    "expense-check-vba-handson": ("office", [("1f9fe", "申請"), AI, ("2705", "チェック")], [None, None], "chain"),
    "invoice-output-vba-handson": ("office", [("1f4ca", "売上"), AI, ("1f4c4", "請求書")], [None, None], "chain"),
    "meeting-rooms-vba-handson": ("office", [("1f4c5", "予約"), AI, ("1f6aa", "会議室")], [None, None], "chain"),
    "payment-matching-vba-handson": ("office", [("1f4b4", "入金"), AI, ("1f9fe", "請求")], [None, None], "chain"),
    "sales-forecast-vba-handson": ("office", [("1f4c8", "売上"), AI, ("1f52e", "予測")], [None, None], "chain"),
    "shift-scheduling-vba-handson": ("office", [("1f64b", "希望"), AI, ("1f4c5", "シフト表")], [None, None], "chain"),
    "team-split-vba-handson": ("office", [("1f465", "参加者"), AI, ("1f5c2", "班分け")], [None, None], "chain"),
    "timetable-vba-handson": ("office", [("1f469-200d-1f3eb", "講師"), AI, ("1f5d3", "時間割")], [None, None], "chain"),
}

NODE = dict(w=140, h=136, label_scale="title")


def build(slug):
    category, nodes, labels, form = SPECS[slug]
    c = Canvas(W, H, bg=PALETTE[COLORS[category]]["bg"], display_width=W)
    cy = H / 2
    if form == "chain":
        xs = [100, 320, 540]
        ns = [c.node(x, cy, label, emoji_cp=cp, **{**NODE, "label_scale": "heading"}) for x, (cp, label) in zip(xs, nodes)]
        for a, b, label in zip(ns, ns[1:], labels):
            c.link(a, b, label=label, weight="thick", label_pos="above")
    elif form == "fan":
        src = c.node(150, cy, nodes[0][1], emoji_cp=nodes[0][0], **NODE)
        for y, (cp, label) in zip((cy - 85, cy + 85), nodes[1:]):
            dst = c.node(470, y, label, emoji_cp=cp, w=110, h=100, label_scale="heading")
            c.link(src, dst, weight="thick")
    elif form == "pair":
        a = c.node(150, cy, nodes[0][1], emoji_cp=nodes[0][0], **NODE)
        b = c.node(490, cy, nodes[1][1], emoji_cp=nodes[1][0], **NODE)
        c.link(a, b, label=labels[0], both=True, weight="thick", label_pos="above")
    elif form == "cycle":
        a = c.node(150, cy, nodes[0][1], emoji_cp=nodes[0][0], **NODE)
        b = c.node(490, cy, nodes[1][1], emoji_cp=nodes[1][0], **NODE)
        c.link(a, b, label=labels[0], offset=22, weight="thick", label_pos="above")
        c.link(b, a, label=labels[1], offset=22, primary=False, weight="thick", label_pos="below")
    return c.save(f"{slug}.svg")


if __name__ == "__main__":
    os.chdir(pathlib.Path(__file__).parent)
    for slug in sys.argv[1:] or SPECS:
        print(build(slug))
