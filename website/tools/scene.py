# Draws the North Pole backdrop as SVG on stdout (rendered to scene.jpg).
# "village" and "runway" draw the see-through foregrounds for the North Pole Cam;
# extras.js animates the sky, snow, smoke, elves, reindeer and sleigh around them.
import random, math, sys
MODE=sys.argv[1] if len(sys.argv)>1 else 'full'
random.seed(24)
W,H=2400,1500
o=[]; mute=False
def a(x):
    if not mute: o.append(x)
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
a('''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030a20"/><stop offset=".45" stop-color="#0b2358"/><stop offset=".78" stop-color="#2b5a9c"/><stop offset="1" stop-color="#7fa9d6"/></linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6bff" stop-opacity="0"/><stop offset=".45" stop-color="#48d6c8" stop-opacity=".35"/><stop offset=".92" stop-color="#6dffb4" stop-opacity=".85"/><stop offset="1" stop-color="#6dffb4" stop-opacity="0"/></linearGradient>
<radialGradient id="moon"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#f3e6bd"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fff3c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffc45a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient>
<linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d93c9"/><stop offset="1" stop-color="#4a73ad"/></linearGradient>
<linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#456ea9"/><stop offset="1" stop-color="#2b5088"/></linearGradient>
<linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c6ea"/><stop offset="1" stop-color="#5f88be"/></linearGradient>
<linearGradient id="s2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e6fa"/><stop offset="1" stop-color="#7fa3d2"/></linearGradient>
<filter id="b14"><feGaussianBlur stdDeviation="14 5"/></filter><filter id="b3"><feGaussianBlur stdDeviation="3"/></filter></defs>''')
mute=MODE!='full'
a(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
for _ in range(620):
    y=random.random()**1.4*950; a(f'<circle cx="{random.random()*W:.0f}" cy="{y:.0f}" r="{random.choice([.8,1,1.2,1.6,2.3])}" fill="#fff" opacity="{random.uniform(.3,1):.2f}"/>')
# aurora: many thin vertical rays hanging from a wavy lower edge
for base,amp,ph,ht,op in [(560,70,0,430,.5),(690,50,2.1,330,.38),(440,60,4,330,.3)]:
    a(f'<g filter="url(#b14)" opacity="{op}">')
    for x in range(-40,W+40,13):
        y=base+amp*math.sin(x/260+ph)+amp*.45*math.sin(x/97+ph*2)
        h=ht*(.65+.35*math.sin(x/61+ph)*math.sin(x/143))
        a(f'<rect x="{x}" y="{y-h:.0f}" width="15" height="{h:.0f}" fill="url(#au)" opacity="{.6+.4*math.sin(x/37+ph):.2f}"/>')
    a('</g>')
a('<circle cx="1930" cy="260" r="300" fill="url(#halo)"/><circle cx="1930" cy="260" r="88" fill="url(#moon)"/><g fill="#dccb98" opacity=".55"><circle cx="1900" cy="235" r="17"/><circle cx="1955" cy="288" r="23"/><circle cx="1962" cy="222" r="10"/><circle cx="1903" cy="300" r="9"/></g>')
mute=False
def ridge(y,rough,step,fill,cap):
    pts=[];x=-60;up=True
    while x<W+120:
        pts.append((x,y-(random.uniform(.55,1)*rough if up else random.uniform(0,.25)*rough)));up=not up;x+=random.uniform(.7,1.3)*step
    a(f'<path d="M-60 {H} '+' '.join(f'L{x:.0f} {v:.0f}' for x,v in pts)+f' L{W+120} {H}Z" fill="{fill}"/>')
    for i in range(1,len(pts)-1):
        (px,py),(lx,ly),(rx,ry)=pts[i],pts[i-1],pts[i+1]
        if py<ly and py<ry:
            t=.42; L=(px+(lx-px)*t,py+(ly-py)*t); R=(px+(rx-px)*t,py+(ry-py)*t); w=R[0]-L[0]
            z=' '.join(f'L{R[0]-w*k/6:.0f} {R[1]+(L[1]-R[1])*k/6+(-22 if k%2 else 16):.0f}' for k in range(1,6))
            a(f'<path d="M{px:.0f} {py:.0f} L{R[0]:.0f} {R[1]:.0f} {z} L{L[0]:.0f} {L[1]:.0f}Z" fill="{cap}"/>')
            a(f'<path d="M{px:.0f} {py:.0f} L{R[0]:.0f} {R[1]:.0f} L{px+w*.1:.0f} {py+(R[1]-py)*.8:.0f}Z" fill="#1d3f78" opacity=".22"/>')
ridge(1090,330,150,'url(#m1)','#dce9fb'); ridge(1150,210,115,'url(#m2)','#b9d0ef')
def hill(y,amp,per,ph,fill):
    f=lambda x:y+amp*math.sin(x/per+ph)+amp*.4*math.sin(x/(per*.43)+ph)
    a(f'<path d="M0 {H} '+' '.join(f'L{x} {f(x):.0f}' for x in range(0,W+20,20))+f' L{W} {H}Z" fill="{fill}"/>'); return f
def pine(x,y,h,dark='#12355a'):
    a(f'<rect x="{x-h*.03:.1f}" y="{y-h*.1:.1f}" width="{h*.06:.1f}" height="{h*.13:.1f}" fill="#2d2130"/>')
    for k in range(4):
        top=y-h+k*h*.2; bot=top+h*.34; w=h*(.13+.075*k)
        a(f'<path d="M{x} {top:.0f} L{x+w:.0f} {bot:.0f} Q{x} {bot-h*.05:.0f} {x-w:.0f} {bot:.0f}Z" fill="{dark}"/><path d="M{x} {top:.0f} L{x-w:.0f} {bot:.0f} Q{x-w*.35:.0f} {bot-h*.06:.0f} {x-w*.1:.0f} {top+h*.13:.0f}Z" fill="#e6f0fd" opacity=".88"/>')
f1=hill(1175,20,300,1,'url(#s1)')
for _ in range(120):
    x=random.random()*W
    if 760<x<1640 and random.random()<.7: continue
    pine(round(x),f1(x)+random.uniform(0,18),random.uniform(50,105),'#1d466f')
mute=MODE=='runway'
f2=hill(1262,22,380,2.4,'url(#s2)')
def house(x,w,h,wall,roof=1.0,chim=True):
    y=f2(x)+14; l=x-w/2; t=y-h; rh=w*.55*roof
    a(f'<ellipse cx="{x}" cy="{y}" rx="{w*1.15}" ry="{h*.85}" fill="url(#lamp)"/>')
    if chim:
        a(f'<rect x="{x+w*.2}" y="{t-rh*.95}" width="{w*.13}" height="{rh*.7}" fill="#5b2a34"/><rect x="{x+w*.18}" y="{t-rh*1.0}" width="{w*.17}" height="9" rx="4" fill="#fff"/>')
        if MODE=='full': a(f'<g fill="#dfe9f8" opacity=".3" filter="url(#b3)"><circle cx="{x+w*.29}" cy="{t-rh*1.2}" r="11"/><circle cx="{x+w*.36}" cy="{t-rh*1.45}" r="16"/><circle cx="{x+w*.5}" cy="{t-rh*1.78}" r="22"/></g>')
    a(f'<rect x="{l}" y="{t}" width="{w}" height="{h}" fill="{wall}"/><path d="M{l} {t} L{x} {t-rh} L{l+w} {t}Z" fill="{wall}"/>')
    a(f'<path d="M{l-16} {t+12} L{x} {t-rh-6} L{l+w+16} {t+12}" fill="none" stroke="#fff" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>')
    ds=h*.6; a(f'<path d="M{x-w*.09} {y} v{-ds*.7} a{w*.09} {w*.09} 0 0 1 {w*.18} 0 v{ds*.7}Z" fill="#3b1d23"/><circle cx="{x}" cy="{y-ds*.72}" r="{w*.045}" fill="none" stroke="#5fae62" stroke-width="5"/>')
    for wx in (x-w*.3,x+w*.3):
        s=w*.19; a(f'<rect x="{wx-s/2}" y="{y-h*.68}" width="{s}" height="{s*1.15}" rx="3" fill="#ffd873" stroke="#fff3d6" stroke-width="4"/><path d="M{wx} {y-h*.68} v{s*1.15} M{wx-s/2} {y-h*.68+s*.57} h{s}" stroke="#a5642a" stroke-width="3"/>')
    a(f'<circle cx="{x}" cy="{t-rh*.38}" r="{w*.075}" fill="#ffd873" stroke="#fff3d6" stroke-width="4"/>')
    for k in range(9):
        q=k/8; bx=l-10+(w+20)*q; by=t+26-rh*(1-abs(2*q-1)); a(f'<circle cx="{bx:.0f}" cy="{by:.0f}" r="5" fill="{["#ff5a5f","#ffd45c","#69e08c","#6fc6ff"][k%4]}"/>')
house(850,125,82,'#a5432f'); house(1010,150,100,'#7d2b38'); house(1610,135,86,'#a5432f'); house(1450,150,98,'#8a3a2c'); house(1230,235,140,'#99283a',1.05)
# big tree with lights
tx,ty=1090+650,f2(1740)+20
for x,h in [(690,190),(610,150),(760,130),(1740,215),(1830,160),(1900,130)]: pine(x,f2(x)+20,h)
f3=hill(1362,24,430,.4,'#eef5ff')
def deer(x,s,flip=1):
    y=f3(x)+12
    a(f'<g transform="translate({x} {y:.0f}) scale({s*flip} {s})" fill="#4a3040" stroke="#4a3040" stroke-linecap="round"><ellipse cx="0" cy="-62" rx="38" ry="19"/><path d="M-26 -52 V0 M-16 -50 V0 M20 -50 V0 M29 -54 V0" stroke-width="7"/><path d="M28 -68 L50 -104" stroke-width="16"/><ellipse cx="60" cy="-109" rx="18" ry="10"/><path d="M50 -116 q-8 -24 -26 -32 M41 -134 q2 -14 -2 -24 M54 -117 q6 -24 22 -32 M62 -137 q-2 -12 2 -22" fill="none" stroke-width="4"/><path d="M33 -92 l18 10" stroke="#e8283c" stroke-width="7"/><circle cx="78" cy="-108" r="5" fill="#ff3b4e" stroke="none"/></g>')
if MODE=='full': deer(880,.75); deer(1010,.65); deer(1590,.75,-1)
# striped pole
px,py=1362,f3(1362)+10
a(f'<rect x="{px-9}" y="{py-170:.0f}" width="18" height="170" rx="6" fill="#fff"/>')
for k in range(6): a(f'<path d="M{px-9} {py-10-k*28:.0f} l18 -13 v-12 l-18 13Z" fill="#e8283c"/>')
a(f'<circle cx="{px}" cy="{py-180:.0f}" r="18" fill="#ffc94a"/>')
for x,h in [(60,390),(210,290),(340,215),(2330,410),(2180,300),(2060,220)]: pine(x,f3(x)+34,h,'#0d2c4e')
if MODE=='runway':
    mute=False
    a(f'<rect y="1235" width="{W}" height="265" fill="#e4eefc"/><rect y="1290" width="{W}" height="104" fill="#34466b"/><path d="M0 1342H{W}" stroke="#f4f7ff" stroke-width="7" stroke-dasharray="70 60"/><path d="M0 1290H{W} M0 1394H{W}" stroke="#fff" stroke-width="10"/>')
    # sleigh barn
    a('<ellipse cx="370" cy="1240" rx="360" ry="120" fill="url(#lamp)"/><rect x="150" y="1010" width="440" height="236" fill="#99283a"/><path d="M150 1010 L370 860 L590 1010Z" fill="#99283a"/><path d="M122 1026 L370 852 L618 1026" fill="none" stroke="#fff" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/><rect x="262" y="1066" width="216" height="180" fill="#ffcf6b"/><path d="M262 1066h216v180h-216z M370 1066v180" fill="none" stroke="#fff3d6" stroke-width="9"/><circle cx="370" cy="966" r="30" fill="#ffd873" stroke="#fff3d6" stroke-width="7"/>')
    # control tower
    a('<path d="M1960 1246 L1990 900 H2090 L2120 1246Z" fill="#fff"/>')
    for k in range(5): y=1220-k*66; a(f'<path d="M{1962+k*6} {y} L{2118-k*6} {y-44} v-30 L{1962+k*6+2} {y-30}Z" fill="#e8283c"/>')
    a('<path d="M1920 800 H2160 L2130 912 H1950Z" fill="#ffd873"/><path d="M1920 800 H2160 L2130 912 H1950Z M2000 800 L1998 912 M2080 800 L2082 912" fill="none" stroke="#24406f" stroke-width="9"/><rect x="1938" y="908" width="204" height="22" rx="8" fill="#24406f"/><path d="M1900 804 Q2040 700 2180 804Z" fill="#fff"/><path d="M2040 760 V660" stroke="#24406f" stroke-width="9"/>')
    a('<path d="M0 1450 Q700 1415 1300 1446 T2400 1436 V1500 H0Z" fill="#fff"/></svg>')
else: a(f'<path d="M0 1455 Q600 1405 1200 1450 T2400 1440 V1500 H0Z" fill="#fff"/></svg>')
print(''.join(o))
