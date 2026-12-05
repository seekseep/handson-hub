import math
def P(cx,cy,r,deg):
    a=math.radians(deg); return (cx+r*math.cos(a), cy+r*math.sin(a))
def f(p): return f"{p[0]:.2f},{p[1]:.2f}"
def sector(cx,cy,r0,r1,a0,a1):
    """annular sector, angles in degrees (SVG coords, y down)"""
    large=1 if (a1-a0)>180 else 0
    p0=P(cx,cy,r1,a0);p1=P(cx,cy,r1,a1);p2=P(cx,cy,r0,a1);p3=P(cx,cy,r0,a0)
    if r0<=0.01:
        return f"M{f((cx,cy))}L{f(p0)}A{r1},{r1} 0 {large} 1 {f(p1)}Z"
    return f"M{f(p0)}A{r1},{r1} 0 {large} 1 {f(p1)}L{f(p2)}A{r0},{r0} 0 {large} 0 {f(p3)}Z"

A0,A1=200,340  # fan opens upward

def mark_matsuri(c):
    """A: 祭り扇。朱と白の交互の面、骨、金の要"""
    cx,cy,R,r=50,78,70,26
    n=8; out=[]
    step=(A1-A0)/n
    for i in range(n):
        col=c['shu'] if i%2==0 else c['paper']
        out.append(f'<path d="{sector(cx,cy,r,R,A0+i*step,A0+(i+1)*step)}" fill="{col}"/>')
    out.append(f'<path d="{sector(cx,cy,r,R,A0,A1)}" fill="none" stroke="{c["sumi"]}" stroke-width="3" stroke-linejoin="round"/>')
    for i in range(n+1):
        a=A0+i*step; out.append(f'<line x1="{cx}" y1="{cy}" x2="{f(P(cx,cy,r,a)).split(",")[0]}" y2="{f(P(cx,cy,r,a)).split(",")[1]}" stroke="{c["sumi"]}" stroke-width="3" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="6" fill="{c["kin"]}" stroke="{c["sumi"]}" stroke-width="2.5"/>')
    return "\n".join(out)

def mark_hiraku(c, filled=5):
    """B: ひらく扇。5 枚の羽が一枚ずつひらく（進み具合にも使える）"""
    cx,cy,R,r=50,80,72,20
    n=5; gap=7; step=(A1-A0)/n; out=[]
    for i in range(n):
        col=c['shu'] if i<filled else c['line']
        out.append(f'<path d="{sector(cx,cy,r+8,R,A0+i*step+gap/2,A0+(i+1)*step-gap/2)}" fill="{col}" stroke="{col}" stroke-width="3" stroke-linejoin="round"/>')
    for i in range(n):
        a=A0+(i+0.5)*step; x,y=P(cx,cy,r+8,a)
        out.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.2f}" y2="{y:.2f}" stroke="{c["ink"]}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="{c["ink"]}"/>')
    return "\n".join(out)

def mark_nigiwai(c):
    """C: にぎわい扇。丸い扇、山吹の縁取り、音頭のリズムの三つの点"""
    cx,cy,R,r=50,80,70,0
    out=[]
    out.append(f'<path d="{sector(cx,cy,0,R,A0,A1)}" fill="{c["shu"]}" stroke="{c["shu"]}" stroke-width="10" stroke-linejoin="round"/>')
    out.append(f'<path d="{sector(cx,cy,R-16,R-6,A0+4,A1-4)}" fill="{c["yamabuki"]}"/>')
    for a in (235,270,305):
        x0,y0=P(cx,cy,24,a); x1,y1=P(cx,cy,R-24,a)
        out.append(f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="{c["paper"]}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="{sector(cx,cy,0,20,A0,A1)}" fill="{c["ai"]}"/>')
    return "\n".join(out)
