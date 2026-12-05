#!/usr/bin/env python3
"""タヌキのマスコットを Web 用に書き出す（brand/mascot/README.md）。

    python3 brand/mascot/build.py

- manifest.json を確かめる（id の重複・ファイルの有無・グループ・場面の名前）
- src/ にあって manifest.json に無い画像を知らせる（足し忘れ）
- 透明な余白を切り、長い辺 384px（表示 192px の 2 倍）と 192px の WebP を hub/public/mascot/ に書き出す
  status が "fix"（作り直し待ち）のものは書き出さない
- 一覧の画像 contact-sheet.png を作る（README とレビュー用）

Pillow が要る（pip install pillow）。
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "hub" / "public" / "mascot"
SIZES = {"": 384, "-192": 192}


def load():
    m = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    errors, seen = [], set()
    for p in m["poses"]:
        if p["id"] in seen:
            errors.append(f"id が重複: {p['id']}")
        seen.add(p["id"])
        if p["group"] not in m["groups"]:
            errors.append(f"{p['id']}: グループが無い: {p['group']}")
            continue
        src = HERE / "src" / m["groups"][p["group"]]["dir"] / p["file"]
        if not src.exists():
            errors.append(f"{p['id']}: ファイルが無い: {src.relative_to(ROOT)}")
        p["_src"] = src
        for s in p.get("scenes", []):
            if s not in m["scenes"]:
                errors.append(f"{p['id']}: 場面が scenes に無い: {s}")
        if p["status"] not in ("ok", "fix"):
            errors.append(f"{p['id']}: status は ok か fix: {p['status']}")
    listed = {p["_src"] for p in m["poses"] if "_src" in p}
    for f in sorted((HERE / "src").glob("*/*.png")):
        if f not in listed:
            print(f"[mascot] manifest.json に無い画像: {f.relative_to(ROOT)}", file=sys.stderr)
    if errors:
        sys.exit("[mascot] " + "\n[mascot] ".join(errors))
    return m


def trimmed(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(box) if box else im


def fit(im: Image.Image, long_side: int) -> Image.Image:
    r = long_side / max(im.size)
    return im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)


def font(size: int):
    for f in (
        "/System/Library/Fonts/ヒラギノ角ゴシック W4.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
    ):
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def contact_sheet(m, images):
    cols, cell, pad = 5, 240, 16
    rows = (len(images) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * (cell + 56)), "#FBF7F0")
    d, f, fs = ImageDraw.Draw(sheet), font(18), font(14)
    for i, (p, im) in enumerate(images):
        x, y = (i % cols) * cell, (i // cols) * (cell + 56)
        t = fit(im, cell - pad * 2)
        sheet.paste(t, (x + (cell - t.width) // 2, y + pad + (cell - pad * 2 - t.height) // 2), t)
        d.text((x + pad, y + cell), f"{p['no']:02d} {p['id']}", fill="#231815", font=f)
        label = p["pose"] + ("（作り直し待ち）" if p["status"] == "fix" else "")
        d.text((x + pad, y + cell + 26), label, fill="#B42D17" if p["status"] == "fix" else "#6B5E55", font=fs)
    sheet.save(HERE / "contact-sheet.png", optimize=True)


def main():
    m = load()
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.webp"):
        old.unlink()
    images = []
    for p in sorted(m["poses"], key=lambda p: p["no"]):
        im = trimmed(p["_src"])
        images.append((p, im))
        if p["status"] != "ok":
            continue
        for suffix, size in SIZES.items():
            fit(im, size).save(OUT / f"{p['id']}{suffix}.webp", "WEBP", quality=88, method=6)
    contact_sheet(m, images)
    ok = sum(p["status"] == "ok" for p in m["poses"])
    print(f"[mascot] {ok} 種を {OUT.relative_to(ROOT)} に書き出した（全 {len(m['poses'])} 種）")


if __name__ == "__main__":
    main()
