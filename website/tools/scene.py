# Draws the New Year skyline as SVG on stdout (rendered to scene.jpg by render.js). An invented city.
import random, math
random.seed(2027)
W,H,B=2400,1500,1190
o=[]; a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">')
a('''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040818"/><stop offset=".45" stop-color="#0a1a44"/><stop offset=".8" stop-color="#1f4a86"/><stop offset="1" stop-color="#5a8fc4"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17396c"/><stop offset="1" stop-color="#050d25"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffdf94" stop-opacity=".6"/><stop offset="1" stop-color="#ffdf94" stop-opacity="0"/></radialGradient>
<filter id="blur"><feGaussianBlur stdDeviation="7 2"/></filter></defs>''')
a(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
for _ in range(480): a(f'<circle cx="{random.random()*W:.0f}" cy="{random.random()**1.5*820:.0f}" r="{random.choice([.8,1,1.3,1.8,2.3])}" fill="#fff" opacity="{random.uniform(.25,.95):.2f}"/>')
a('<g id="city" transform="translate(240 338) scale(.8)">')
def block(x,w,h,fill,win,lit,roof=0):
    y=B-h; a(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}"/>')
    if roof==1: a(f'<path d="M{x:.0f} {y:.0f} L{x+w/2:.0f} {y-w*.55:.0f} L{x+w:.0f} {y:.0f}Z" fill="{fill}"/>')
    if roof==2: a(f'<rect x="{x+w*.25:.0f}" y="{y-26:.0f}" width="{w*.5:.0f}" height="26" fill="{fill}"/><path d="M{x+w/2:.0f} {y-20:.0f}V{y-110:.0f}" stroke="{fill}" stroke-width="6"/><circle cx="{x+w/2:.0f}" cy="{y-112:.0f}" r="5" fill="#ff5a5f"/>')
    if roof==3: a(f'<path d="M{x:.0f} {y+1:.0f} Q{x+w/2:.0f} {y-w*.8:.0f} {x+w:.0f} {y+1:.0f}Z" fill="{fill}"/>')
    if roof==4: a(f'<path d="M{x:.0f} {y+1:.0f} L{x+w:.0f} {y-w*.5:.0f} V{y+1:.0f}Z" fill="{fill}"/>')
    n=max(2,int(w//22)); gx=w/n
    for r in range(int((h-24)//26)):
        for k in range(n):
            if random.random()<lit: a(f'<rect x="{x+gx*k+gx*.25:.1f}" y="{y+16+r*26}" width="{gx*.5:.1f}" height="13" fill="{random.choice(win)}" opacity="{random.uniform(.55,1):.2f}"/>')
x=-320
while x<W+320:
    w=random.uniform(70,140); block(x,w,random.uniform(190,430),random.choice(['#1d437a','#1a3d71','#214a83']),['#9cc4ef','#ffe2a0'],.2,random.choice([0,0,2,4])); x+=w+random.uniform(-6,10)
x=-330
while x<W+320:
    w=random.uniform(84,165); mid=abs(x+w/2-1200)
    h=random.uniform(110,300)+(150*max(0,1-abs(mid-420)/330) if mid>150 else -60)
    if 330<x+w/2<760 or x>1640 and x<2400: h=random.uniform(80,150)
    block(x,w,max(80,h),random.choice(['#0c1f47','#0e2450','#0a1a3e']),['#ffd36b','#ffe6ae','#fff3d2','#ffc04d'],.46,random.choice([0,0,1,2,3,4])); x+=w+random.uniform(0,12)
# observation needle
a(f'<path d="M898 {B} L914 640 H926 L942 {B}Z" fill="#0f2857"/><ellipse cx="920" cy="690" rx="58" ry="20" fill="#16346c"/><ellipse cx="920" cy="682" rx="46" ry="12" fill="#ffd36b"/><path d="M920 650V520" stroke="#16346c" stroke-width="8"/><circle cx="920" cy="516" r="7" fill="#ff5a5f"/>')
# clock tower
a(f'<circle cx="1200" cy="742" r="330" fill="url(#glow)"/><rect x="1120" y="640" width="160" height="{B-640}" fill="#12305f"/><rect x="1106" y="628" width="188" height="24" fill="#d9a63c"/><rect x="1106" y="850" width="188" height="16" fill="#d9a63c"/><path d="M1112 628 L1200 440 L1288 628Z" fill="#1d4a86"/><path d="M1200 446V372" stroke="#ffc94a" stroke-width="9"/><circle cx="1200" cy="368" r="13" fill="#ffe08a"/>')
for k in range(3):
    for j in range(5): a(f'<rect x="{1142+k*44}" y="{892+j*58}" width="28" height="42" rx="14" fill="{"#ffd36b" if (k+j)%3 else "#ffefc4"}"/>')
a('<circle cx="1200" cy="750" r="76" fill="#d9a63c"/><circle cx="1200" cy="750" r="66" fill="#fff6dc"/>')
for k in range(12): t=k*math.pi/6; a(f'<path d="M{1200+52*math.sin(t):.1f} {750-52*math.cos(t):.1f} L{1200+61*math.sin(t):.1f} {750-61*math.cos(t):.1f}" stroke="#12305f" stroke-width="6"/>')
a('<path d="M1200 750 L1192 716" stroke="#12305f" stroke-width="9" stroke-linecap="round"/><path d="M1200 750 L1189.6 700.5" stroke="#12305f" stroke-width="6" stroke-linecap="round"/><circle cx="1200" cy="750" r="7" fill="#12305f"/>')
# big wheel
cx,cy,r=545,930,205
a(f'<g fill="none" stroke="#cfe3fb"><circle cx="{cx}" cy="{cy}" r="{r}" stroke-width="8"/><circle cx="{cx}" cy="{cy}" r="{r-24}" stroke-width="3"/><path d="M{cx-95} {B} L{cx} {cy} L{cx+95} {B}" stroke-width="13"/></g>')
for k in range(20):
    t=k*math.pi/10; X,Y=cx+r*math.cos(t),cy+r*math.sin(t); a(f'<path d="M{cx} {cy}L{X:.0f} {Y:.0f}" stroke="#cfe3fb" stroke-width="2" opacity=".6"/><circle cx="{X:.0f}" cy="{Y:.0f}" r="13" fill="{["#ff5a5f","#ffd45c","#5fe0c0","#6fc6ff"][k%4]}"/>')
a(f'<circle cx="{cx}" cy="{cy}" r="20" fill="#ffd45c"/>')
# bridge
a(f'<g stroke="#cfe3fb" fill="none"><path d="M1600 1130H2720" stroke-width="16"/><path d="M1600 1122 Q1700 1040 1800 850 Q2030 1190 2260 850 Q2400 1090 2720 1122" stroke-width="6"/></g>')
for X in (1800,2260): a(f'<path d="M{X-26} {B+14} L{X-17} 830 H{X+17} L{X+26} {B+14}Z" fill="#cfe3fb"/><rect x="{X-7}" y="880" width="14" height="80" rx="7" fill="#1f4a86"/><rect x="{X-8}" y="990" width="16" height="90" rx="8" fill="#1f4a86"/>')
for k in range(1,18):
    X=1800+k*460/18; q=k/18; Y=850+4*170*q*(1-q); a(f'<path d="M{X:.0f} {Y:.0f}V1124" stroke="#cfe3fb" stroke-width="2.5"/><circle cx="{X:.0f}" cy="{Y:.0f}" r="5" fill="#ffd45c"/>')
a('</g>')
B=1290  # ground line after scaling
a(f'<rect y="{B}" width="{W}" height="{H-B}" fill="url(#sea)"/><g filter="url(#blur)" opacity=".42"><use href="#city" transform="translate(0 {B*1.45:.1f}) scale(1 -.45)"/></g>')
for _ in range(210): y=random.uniform(B+8,1425); w=random.uniform(18,90)*(y-B+90)/220; a(f'<rect x="{random.random()*W:.0f}" y="{y:.0f}" width="{w:.0f}" height="{random.choice([2,3])}" rx="1.5" fill="{random.choice(["#ffd36b","#cfe3fb","#8fb9e8"])}" opacity="{random.uniform(.12,.45):.2f}"/>')
# people on the quay
a(f'<rect y="1436" width="{W}" height="64" fill="#030714"/><path d="M0 1418H{W}" stroke="#030714" stroke-width="6"/>')
x=10
while x<W:
    h=random.uniform(62,96); y=1470-h; a(f'<path d="M{x} 1418V1440" stroke="#030714" stroke-width="5"/><circle cx="{x+16:.0f}" cy="{y:.0f}" r="{h*.15:.1f}" fill="#030714"/><path d="M{x-4:.0f} 1480 Q{x-2:.0f} {y+h*.17:.0f} {x+16:.0f} {y+h*.17:.0f} T{x+36:.0f} 1480Z" fill="#030714"/>')
    q=random.random()
    if q<.4: a(f'<path d="M{x+6:.0f} {y+h*.32:.0f} L{x-8:.0f} {y-h*.2:.0f} M{x+26:.0f} {y+h*.32:.0f} L{x+40:.0f} {y-h*.2:.0f}" stroke="#030714" stroke-width="8" stroke-linecap="round"/>')
    if .28<q<.4: a(f'<circle cx="{x+41:.0f}" cy="{y-h*.3:.0f}" r="16" fill="url(#glow)"/><circle cx="{x+41:.0f}" cy="{y-h*.3:.0f}" r="4" fill="#fff3d2"/>')
    x+=random.uniform(34,64)
a('</svg>'); print(''.join(o))
