"""ハンズ音頭のブランドのアセットを作る。
  python3 brand/src/build.py <fontsource の noto-sans-jp/files のディレクトリ>
出力: brand/assets/*.svg, brand/tokens/tokens.json（W3C Design Tokens、Penpot に読み込める）, brand/tokens/tokens.css
PNG（favicon・OGP）は brand/src/render.cjs で SVG から書き出す。"""
import json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from fan import mark_matsuri
from outline import outline
FONTS=sys.argv[1]; ROOT=os.path.dirname(HERE)
T=json.load(open(f'{HERE}/tokens.source.json'))
L={k:v['value'] for k,v in T['light'].items()}; D={k:v['value'] for k,v in T['dark'].items()}
os.makedirs(f'{ROOT}/assets',exist_ok=True); os.makedirs(f'{ROOT}/tokens',exist_ok=True)
VB=(-22,2,144,88)  # マークの外枠（扇の縁の外側まで）
def mark(shu,paper,sumi,kin): return mark_matsuri(dict(shu=shu,paper=paper,sumi=sumi,kin=kin))
def svg(inner,vb,w,h,title):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str,vb))}" width="{w}" height="{h}" role="img" aria-label="{title}">\n<title>{title}</title>\n{inner}\n</svg>\n'
V={
 'color':      dict(m=(L['shu'],L['paper'],L['sumi'],L['kin']), text=L['sumi'], note='標準。白・生成りの地に'),
 'reverse':    dict(m=(L['shu'],L['paper'],L['paper'],L['kin']), text=L['paper'], note='墨・暗い地に（骨と縁を白に）'),
 'mono-sumi':  dict(m=(L['sumi'],L['paper'],L['sumi'],L['sumi']), text=L['sumi'], note='1 色で刷るとき（墨）'),
 'mono-white': dict(m=(L['paper'],'none',L['paper'],L['paper']), text=L['paper'], note='朱の地・写真の上に（白 1 色）'),
}
for k,v in V.items():
    m=mark(*v['m'])
    open(f'{ROOT}/assets/mark-{k}.svg','w').write(svg(m,VB,144,88,'ハンズ音頭'))
    d,w=outline('ハンズ音頭',800,58,files_dir=FONTS,tracking=2)
    # 横組み: マーク高さ 88 → 文字の高さはマークの約 0.66。マークと文字の間はマークの高さの 0.3
    tx=144+26; W=round(tx+w+4)
    inner=f'<g transform="translate(22,-2)">{m}</g>\n<path transform="translate({tx},68)" d="{d}" fill="{v["text"]}"/>'
    open(f'{ROOT}/assets/logo-{k}.svg','w').write(svg(inner,(0,0,W,88),W,88,'ハンズ音頭'))
# favicon / アプリのアイコン: 生成りの角丸に標準のマーク
fav=f'<rect x="-22" y="-26" width="144" height="144" rx="30" fill="{L["kinari"]}"/>\n<g transform="translate(50,48) scale(1.05) translate(-50,-48)">{mark(L["shu"],L["paper"],L["sumi"],L["kin"])}</g>'
open(f'{ROOT}/assets/favicon.svg','w').write(svg(fav,(-22,-26,144,144),64,64,'ハンズ音頭'))
# OGP の既定画像（1200x630）: 朱の地に白い箱とロゴ
d,w=outline('ハンズ音頭',800,96,files_dir=FONTS,tracking=3)
d2,w2=outline('手を動かして学ぶ、無料のハンズオン教材',700,40,files_dir=FONTS)
og=f'''<rect width="1200" height="630" fill="{L["shu"]}"/>
<rect x="128" y="143" width="960" height="360" fill="{L["sumi"]}"/>
<rect x="112" y="127" width="960" height="360" fill="{L["paper"]}" stroke="{L["sumi"]}" stroke-width="6"/>
<g transform="translate(200,190) scale(1.6)"><g transform="translate(22,-2)">{mark(L["shu"],L["paper"],L["sumi"],L["kin"])}</g></g>
<path transform="translate(500,330)" d="{d}" fill="{L["sumi"]}"/>
<path transform="translate({592-w2/2+0:.0f},430)" d="{d2}" fill="{L["sumi-muted"]}"/>'''
open(f'{ROOT}/assets/og-default.svg','w').write(svg(og,(0,0,1200,630),1200,630,'ハンズ音頭'))
# カテゴリのページの OGP 画像（1200x630）: 既定の画像と同じ朱の地・白い箱に、カテゴリ名と「のハンズオン」。ロゴは箱の下に白 1 色で
# カテゴリのキーと名前は hub/src/lib/handsons.mjs の CATEGORIES と揃える。出力は og-category-<key>.svg（PNG は render.cjs）
CATEGORIES=json.load(open(f'{HERE}/categories.json'))
lw_d,lw_w=outline('ハンズ音頭',800,44,files_dir=FONTS,tracking=2)
for key,label in CATEGORIES.items():
    size=88
    while True:
        d1,w1=outline(label,800,size,files_dir=FONTS,tracking=2)
        if w1<=580 or size<=48: break
        size-=4
    d2,w2=outline('のハンズオン',700,52,files_dir=FONTS,tracking=2)
    tx=420  # 文字の左端（扇の右）
    inner=f'''<rect width="1200" height="630" fill="{L["shu"]}"/>
<rect x="128" y="103" width="960" height="360" fill="{L["sumi"]}"/>
<rect x="112" y="87" width="960" height="360" fill="{L["paper"]}" stroke="{L["sumi"]}" stroke-width="6"/>
<g transform="translate(176,170) scale(1.45)"><g transform="translate(22,-2)">{mark(L["shu"],L["paper"],L["sumi"],L["kin"])}</g></g>
<path transform="translate({tx},{232+size*0.5:.0f})" d="{d1}" fill="{L["sumi"]}"/>
<path transform="translate({tx},{340+size*0.25:.0f})" d="{d2}" fill="{L["sumi-muted"]}"/>
<g transform="translate({600-(144*0.6+16+lw_w)/2:.0f},508) scale(0.6)">{mark(L["paper"],"none",L["paper"],L["paper"])}</g>
<path transform="translate({600-(144*0.6+16+lw_w)/2+144*0.6+16:.0f},551)" d="{lw_d}" fill="{L["paper"]}"/>'''
    open(f'{ROOT}/assets/og-category-{key}.svg','w').write(svg(inner,(0,0,1200,630),1200,630,f'{label}のハンズオン | ハンズ音頭'))
# トークン
tok={'color':{k:{'$type':'color','$value':v['value'],'$description':f'{v["name"]}: {v["use"]}'} for k,v in T['light'].items()},
     'color-dark':{k:{'$type':'color','$value':v} for k,v in D.items()},
     'font':{'family':{'$type':'fontFamilies','$value':T['font']['family']},
             **{k:{'$type':'fontWeights','$value':str(v)} for k,v in T['font'].items() if k.startswith('weight')},
             **{k:{'$type':'fontSizes','$value':v} for k,v in T['font'].items() if k.startswith('size')},
             **{k:{'$type':'number','$value':v} for k,v in T['font'].items() if k.startswith('line')}},
     'radius':{k:{'$type':'borderRadius','$value':v} for k,v in T['radius'].items()}}
open(f'{ROOT}/tokens/tokens.json','w').write(json.dumps(tok,ensure_ascii=False,indent=2)+'\n')
css=['/* ハンズ音頭のブランドのトークン。brand/src/build.py が tokens.source.json から作る。手で書き換えない */',':root {']
css+= [f'  --hd-{k}: {v};' for k,v in L.items()]
css+= [f'  --hd-font: {T["font"]["family"]};']+[f'  --hd-{k}: {v};' for k,v in T['font'].items() if k!='family']
css+= [f'  --hd-radius-{k}: {v};' for k,v in T['radius'].items()]+[f'  --hd-shadow-box: {T["shadow"]["box"]};','  /* テーマで変わらない色。朱の地のヒーローや OGP など、ポスターのように見せる所に使う */']+[f'  --hd-fixed-{k}: {v};' for k,v in L.items()]+['}']
css+= ['@media (prefers-color-scheme: dark) {','  :root {']+[f'    --hd-{k}: {v};' for k,v in D.items()]+['  }','}']
open(f'{ROOT}/tokens/tokens.css','w').write('\n'.join(css)+'\n')
# コントラスト（ガイドに載せる）
def lum(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b): la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
pairs=[('sumi','kinari'),('sumi','paper'),('sumi-muted','paper'),('sumi-muted','kinari'),('shu-strong','paper'),('shu','paper'),('paper','shu'),('paper','shu-strong'),('shu-strong','shu-soft')]
for a,b in pairs: print(f'{T["light"][a]["name"]} on {T["light"][b]["name"]}: {cr(L[a],L[b]):.2f}')
