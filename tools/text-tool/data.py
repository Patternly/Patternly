import json,re,html
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
LAT=''.join(chr(i) for i in range(33,127))+'¡¿«»“”„‘’‚–—…€£°№♥♡★ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝßàáâãäåæçèéêëìíîïñòóôõöøùúûüýÿœŒĀāĂăĄąĆćČčĎďĐđĒēĖėĘęĚěĞğĢģĪīĮįİıĶķĹĺĻļĽľŁłŃńŅņŇňŐőŔŕŘřŚśŞşŠšŢţŤťŪūŮůŰűŲųŸŹźŻżŽžȘșȚț'
CYR=''.join(chr(i) for i in range(0x410,0x450))+'ЁёІіЇїЄєҐґЎў'
# id, label, file, units per square, x/y offset of the grid
PF=[('p5','Micro','Micro5',150,0,0),('pt','Tiny','Tiny5',128,0,0),('pc','Capitals','Silkscreen',125,0,0),('pp','Pixel','PixelifySans',90.9,60,-10),('pa','Arcade','PressStart2P',125,0,0),('pj','Classic','Jersey10',75,0,0),('pk','Block','Jersey15',50,0,0),('pl','Poster','Jersey20',38,0,0),('pb','Bastarda','JacquardaBastarda9',80,0,0),('pg','Old English','Jacquard12',60,0,0),('ph','Cathedral','Jacquard24',30,0,0)]
def b64(bits):
    A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; bits+='0'*(-len(bits)%6)
    return ''.join(A[int(bits[i:i+6],2)] for i in range(0,len(bits),6))
OUT={};sheet=[]
for id,lab,f,u,ox,oy in PF:
    T=TTFont(f'f/{f}.ttf'); c=T.getBestCmap(); upm=T['head'].unitsPerEm; S=10; F=ImageFont.truetype(f'f/{f}.ttf',upm/u*S); gs=T.getGlyphSet(); G={}
    try: F.set_variation_by_axes([400])
    except Exception: pass
    for ch in LAT+CYR+' ':
        if ord(ch) not in c or (id=='pp' and ch in CYR): continue
        adv=max(1,round(gs[c[ord(ch)]].width/u)); W,A,D=adv+12,40,20
        im=Image.new('L',(W*S,(A+D)*S)); ImageDraw.Draw(im).text((4*S-ox/u*S,A*S+oy/u*S),ch,fill=255,font=F,anchor='ls'); px=im.load()
        P=[(x,y) for y in range(A+D) for x in range(W) if px[x*S+5,y*S+5]>127]
        if not P: G[ch]=[adv]; continue
        x0=min(x for x,y in P);x1=max(x for x,y in P);y0=min(y for x,y in P);y1=max(y for x,y in P); s=set(P)
        G[ch]=[adv,x0-4,A-y0,x1-x0+1,b64(''.join('1' if (x,y) in s else '0' for y in range(y0,y1+1) for x in range(x0,x1+1)))]
    cap=G['H'][2]; desc=max(0,-min((g[2]-(len(g[4])*6//g[3]) if len(g)>1 else 0) for k,g in G.items() if k in 'gjpqy'))
    OUT[id]={'n':lab,'c':cap,'g':G}; print(id,lab,'cap',cap,'glyphs',len(G),'cyr',sum(x in G for x in CYR),'bytes',len(json.dumps(G,separators=(',',':'),ensure_ascii=False)))
# backstitch
BF=[('bp','Plain','HersheySans1'),('bs','Script','HersheyScript1'),('bl','Gothic','HersheyGothEnglish'),('br','Neat','EMSReadability'),('ba','Elegant','EMSAllure'),('be','Storybook','EMSElfin'),('bf','Friendly','EMSFelix'),('bt','Technical','EMSTech'),('bo','Rounded','EMSOsmotron')]
def rdp(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=(dx*dx+dy*dy)**.5
    ds=[(abs(dy*(q[0]-a[0])-dx*(q[1]-a[1]))/L if L else ((q[0]-a[0])**2+(q[1]-a[1])**2)**.5) for q in p[1:-1]]
    m=max(ds); i=ds.index(m)+1
    return [a,b] if m<e else rdp(p[:i+1],e)[:-1]+rdp(p[i:],e)
def enc(ps): return ';'.join(' '.join(f'{round(x)},{round(y)}' for x,y in p) for p in ps)
# Cyrillic letters drawn by hand for Plain (cap height 100, baseline 0)
CY={'Б':(70,'60,100 0,100 0,0 40,0 60,10 64,28 58,45 40,54 0,54'),'Г':(60,'0,0 0,100 58,100'),'Ґ':(60,'0,0 0,100 52,100 52,118'),'Д':(84,'0,-20 0,0 76,0 76,-20;12,0 22,40 26,100 64,100 64,0'),'Ё':(68,'60,100 0,100 0,0 60,0;0,54 48,54;18,118 18,121;42,118 42,121'),'Ж':(96,'44,0 44,100;0,100 44,50 88,100;0,0 44,50 88,0'),'З':(66,'2,84 14,98 34,100 52,92 54,74 44,58 24,54;24,54 48,48 58,32 54,12 36,0 14,2 0,16'),'И':(74,'0,100 0,0 66,100 66,0'),'Й':(74,'0,100 0,0 66,100 66,0;18,122 32,112 48,122'),'Л':(72,'0,0 12,20 20,60 22,100 64,100 64,0'),'П':(74,'0,0 0,100 66,100 66,0'),'Ф':(88,'40,0 40,100;40,84 16,80 0,66 0,46 14,32 40,28 66,32 80,46 80,66 64,80 40,84'),'Ц':(82,'0,100 0,0 74,0 74,-20;62,100 62,0'),'Ч':(70,'0,100 0,62 12,48 34,44 62,52;62,100 62,0'),'Ш':(96,'0,100 0,0 88,0 88,100;44,0 44,100'),'Щ':(104,'0,100 0,0 98,0 98,-20;44,0 44,100;86,0 86,100'),'Ъ':(84,'0,100 24,100 24,0 56,0 74,10 78,28 72,45 56,54 24,54'),'Ы':(92,'0,100 0,0 32,0 50,10 54,28 48,45 32,54 0,54;82,100 82,0'),'Ь':(66,'0,100 0,0 34,0 52,10 58,28 52,45 34,54 0,54'),'Э':(76,'2,84 18,97 38,100 58,90 68,66 68,34 58,10 38,0 18,3 2,16;24,52 68,52'),'Є':(76,'66,84 50,97 30,100 10,90 0,66 0,34 10,10 30,0 50,3 66,16;0,52 44,52'),'Ю':(104,'0,0 0,100;0,52 28,52;62,100 42,92 30,70 28,48 32,24 44,6 62,0 80,6 92,24 96,48 92,72 82,92 62,100'),'Я':(70,'62,0 62,100 26,100 8,92 2,74 8,56 26,48 62,48;34,48 0,0'),'Ї':(44,'18,0 18,100;4,118 4,121;32,118 32,121'),'Ў':(70,'0,100 32,44;64,100 20,6 6,0;18,122 32,112 48,122')}
LK=dict(zip('АВЕКМНОРСТХІ','ABEKMHOPCTXI')); LK['У']=None
CY['У']=(70,'0,100 32,44;64,100 20,6 6,0')
for id,lab,f in BF:
    s=open(f'h/hersheytext-2.0.0/package/svg_fonts/{f}.svg',encoding='utf-8').read(); D={}
    for m in re.finditer(r'<glyph ([^>]*?)/?>',s,re.S):
        a=dict(re.findall(r'([\w-]+)="([^"]*)"',m[1])); ch=html.unescape(a.get('unicode',''))
        if len(ch)!=1 or (ch not in LAT and ch!=' '): continue
        ps=[]
        for t,x,y in re.findall(r'([ML]) ?(-?[\d.]+)[ ,](-?[\d.]+)',a.get('d','')):
            if t=='M': ps.append([])
            ps[-1].append((float(x),float(y)))
        if ch=='ß' and id!='bo': continue
        D[ch]=(float(a['horiz-adv-x']),[p for p in ps if p])
    k=100/max(y for p in D['H'][1] for x,y in p); G={}
    for ch,(adv,ps) in D.items():
        ps=[rdp([(x*k,y*k) for x,y in p],1.6) for p in ps]; G[ch]=[round(adv*k),enc(ps)]
    if id=='bp':
        for c,l in LK.items():
            if l: G[c]=G[l]
        for c,(w,d) in CY.items(): G[c]=[w+30,';'.join(' '.join(f'{int(q.split(",")[0])+14},{q.split(",")[1]}' for q in p.split(' ')) for p in d.split(';'))]
        sm=lambda v,k:[round(v[0]*k),';'.join(' '.join(f'{round(int(q.split(",")[0])*k)},{round(int(q.split(",")[1])*k)}' for q in p.split(' ')) for p in v[1].split(';'))]
        for c in list(LK)+list(CY): G[c.lower()]=sm(G[c],.68)
        for c,l in dict(zip('аеорсхі','aeopcx'+'i')).items(): G[c]=G[l]
        G['у']=G['y']
    OUT[id]={'n':lab,'c':100,'g':G}; print(id,lab,len(G),'bytes',len(json.dumps(G,separators=(',',':'),ensure_ascii=False)),[c for c in 'éñüßłž' if c in G])
js=json.dumps(OUT,separators=(',',':'),ensure_ascii=False); open('data.json','w',encoding='utf-8').write(js); print('total',len(js.encode()))
# proof
im=Image.new('L',(1800,1500),255); d=ImageDraw.Draw(im); y=20; z=4
for id,o in OUT.items():
    for line in (['Aa Bbgj Quilt & Rose 1234 éñßŁ','Жизнь Їжак ґЄ']):
        x=20
        if id[0]=='p':
            for ch in line:
                g=o['g'].get(ch) or [3]
                if len(g)>1:
                    bits=''.join(format('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.index(c),'06b') for c in g[4])
                    for i,b in enumerate(bits):
                        if b=='1': X=x+(g[1]+i%g[3])*z; Y=y+(o['c']-g[2]+i//g[3])*z+12; d.rectangle((X,Y,X+z-2,Y+z-2),fill=0)
                x+=g[0]*z
        else:
            for ch in line:
                g=o['g'].get(ch) or [40,'']
                for p in filter(None,g[1].split(';')):
                    q=[tuple(map(int,t.split(','))) for t in p.split(' ')]; d.line([(x+a*.3,y+34-b*.3) for a,b in q],fill=0,width=1)
                x+=g[0]*.3
        if line[0]=='A': x0=x
        y+=0
        if line[0]=='A': y+=max(44,(o['c']+6)*z) if id[0]=='p' else 50
    y+= (max(44,(o['c']+5)*z) if id in('pt','pp','pa') else 46 if id=='bp' else 0)
im.save('proof.png')
