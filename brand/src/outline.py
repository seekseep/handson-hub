# 文字列を Noto Sans JP の字形からパスにする（fontsource の分割 woff2 から字ごとに探す）
import glob, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
def outline(text, weight, size, x0=0, baseline=0, tracking=0, files_dir=None):
    files=sorted(glob.glob(f'{files_dir}/noto-sans-jp-*-{weight}-normal.woff2'))
    fonts=[TTFont(f) for f in files]
    paths=[]; x=x0
    for ch in text:
        for ft in fonts:
            cmap=ft.getBestCmap()
            if ord(ch) in cmap:
                gs=ft.getGlyphSet(); g=cmap[ord(ch)]; upm=ft['head'].unitsPerEm; s=size/upm
                pen=SVGPathPen(gs); tp=TransformPen(pen,(s,0,0,-s,x,baseline)); gs[g].draw(tp)
                paths.append(pen.getCommands()); x+=gs[g].width*s+tracking; break
        else: raise SystemExit(f'no glyph {ch}')
    return ' '.join(paths), x-tracking
if __name__=='__main__':
    d,w=outline('ハンズ音頭',800,58,files_dir=sys.argv[1]); print(len(d),w)
