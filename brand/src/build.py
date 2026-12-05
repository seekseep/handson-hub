import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fan import mark_matsuri, mark_hiraku, mark_nigiwai
OUT=sys.argv[1]
VB='-22 2 144 88'
V={
 'a':dict(name='祭り扇',en='matsuri',
   desc='朱と白の祭り扇。墨の骨と金の要で、和のきちんと感を出す',
   colors=dict(shu='#D9381E',shu_strong='#B42D17',shu_soft='#FBE3DC',sumi='#231815',paper='#FFFFFF',bg='#FBF7F0',kin='#B8902F',line='#E8DFD2',ink='#231815',muted='#6B5E55'),
   dark=dict(shu='#F0664A',bg='#17110F',card='#221A17',ink='#F5EEE6',muted='#B3A497',line='#3A2E28'),
   font='Noto Serif JP',fontw=900,body='Noto Sans JP',mark=mark_matsuri),
 'b':dict(name='ひらく扇',en='hiraku',
   desc='5 枚の羽が一枚ずつひらく扇。学びが一歩ずつ進むことを、進み具合の表示にもそのまま使う',
   colors=dict(shu='#E8452C',shu_strong='#C23219',shu_soft='#FDE7E2',ink='#1C1917',paper='#FFFFFF',bg='#FFFFFF',line='#E7E5E4',muted='#57534E'),
   dark=dict(shu='#FF6A4D',bg='#0F0D0C',card='#1C1917',ink='#F5F5F4',muted='#A8A29E',line='#2E2A27'),
   font='Noto Sans JP',fontw=800,body='Noto Sans JP',mark=mark_hiraku),
 'c':dict(name='にぎわい扇',en='nigiwai',
   desc='丸みのある扇に山吹の縁と三つの点。音頭のリズムとにぎわいを、明るく親しみやすく',
   colors=dict(shu='#EE4B23',shu_strong='#C9380F',shu_soft='#FFE6DC',yamabuki='#F6B40E',ai='#1E3A5F',paper='#FFFFFF',bg='#FFF9F2',line='#F0E2D6',ink='#2A1F1A',muted='#6E5D52'),
   dark=dict(shu='#FF6B45',bg='#141019',card='#201A26',ink='#FFF4EC',muted='#C2B2A6',line='#352C3D'),
   font='M PLUS Rounded 1c',fontw=800,body='M PLUS Rounded 1c',mark=mark_nigiwai),
}
def svg(inner,vb=VB,w=None,h=None):
    wh=f' width="{w}" height="{h}"' if w else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{wh}>\n{inner}\n</svg>\n'
for k,v in V.items():
    d=os.path.join(OUT,k); os.makedirs(d,exist_ok=True)
    c=v['colors']; m=v['mark'](c)
    open(f'{d}/mark.svg','w').write(svg(m,w=144,h=88))
    # 横組みロゴ: マーク + ハンズ音頭
    logo=f'<g transform="translate(22,6)">{m}</g>\n<text x="186" y="72" font-family="{v["font"]}" font-weight="{v["fontw"]}" font-size="58" fill="{c["ink"] if "ink" in c else c["sumi"]}" letter-spacing="2">ハンズ音頭</text>'
    open(f'{d}/logo.svg','w').write(svg(logo,vb='0 0 500 100',w=500,h=100))
    # favicon: 朱の角丸に白い扇（簡略）
    fc=dict(c); fc.update(shu=c['paper'],paper=c['shu'],sumi=c['paper'],kin=c['paper'],ink=c['shu'],line=c['paper'],yamabuki=c['shu'],ai=c['shu'])
    fav=f'<rect x="-22" y="-26" width="144" height="144" rx="30" fill="{c["shu"]}"/><g transform="translate(50,48) scale(0.78) translate(-50,-48)">{v["mark"](fc)}</g>'
    open(f'{d}/favicon.svg','w').write(svg(fav,vb='-22 -26 144 144',w=64,h=64))
    # トークン（W3C Design Tokens 形式。Penpot の Tokens に読み込める）
    tok={'color':{n:{'$type':'color','$value':x} for n,x in c.items()},
         'color-dark':{n:{'$type':'color','$value':x} for n,x in v['dark'].items()},
         'font':{'heading':{'$type':'fontFamilies','$value':v['font']},'body':{'$type':'fontFamilies','$value':v['body']},
                 'heading-weight':{'$type':'fontWeights','$value':str(v['fontw'])}}}
    open(f'{d}/tokens.json','w').write(json.dumps(tok,ensure_ascii=False,indent=2))
json.dump({k:{kk:vv for kk,vv in v.items() if kk!='mark'} for k,v in V.items()},open(f'{OUT}/variants.json','w'),ensure_ascii=False,indent=1)
print('ok')
