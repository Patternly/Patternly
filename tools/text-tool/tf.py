import re,subprocess,json,os,hashlib,sys
from concurrent.futures import ThreadPoolExecutor
L={'hand':'Pacifico,Lobster,Dancing Script:600,Great Vibes,Caveat:600,Sacramento,Satisfy,Kaushan Script,Parisienne,Allura,Alex Brush,Tangerine:700,Cookie,Marck Script,Bad Script,Yellowtail,Courgette,Playball,Comforter,Amatic SC:700,Indie Flower,Patrick Hand,Shadows Into Light,Permanent Marker,Gloria Hallelujah,Neucha,Architects Daughter',
'serif':'Playfair Display:600,Cinzel:600,Abril Fatface,Merriweather:700,Lora:600,Cormorant:700,Yeseva One,DM Serif Display,Old Standard TT:700,Prata,Alfa Slab One,Rye',
'sans':'Montserrat:600,Oswald:500,Bebas Neue,Raleway:700,Nunito:700,Poppins:600,Comfortaa:700,Quicksand:700,Josefin Sans:600,Rubik:600,Jost:600,Archivo Black',
'fun':'Fredoka:600,Baloo 2:700,Bungee,Bangers,Luckiest Guy,Chewy,Titan One,Russo One,Lilita One,Monoton,Righteous,Rubik Mono One,Kelly Slab,Creepster,Mountains of Christmas:700,Emilys Candy,Berkshire Swash',
'old':'UnifrakturCook:700,UnifrakturMaguntia,Pirata One,New Rocker,MedievalSharp,Metamorphous,Uncial Antiqua,Ruslan Display'}
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
def get(u,b=False):
    r=subprocess.run(['curl','-sf','-m','25','-A',UA,u],capture_output=True); return r.stdout if b else r.stdout.decode()
J=[(k,*(x.split(':')+['400'])[:2]) for k,v in L.items() for x in v.split(',')]
def one(j):
    k,n,w=j; css=get('https://fonts.googleapis.com/css2?family='+n.replace(' ','+')+':wght@'+w+'&display=swap'); out=[]
    for m in re.finditer(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})',css,re.S):
        if m[1] in('latin','latin-ext','cyrillic','cyrillic-ext'): out.append((m[1],m[2]))
    return k,n,w,out
with ThreadPoolExecutor(12) as P: R=list(P.map(one,J))
bad=[r[1] for r in R if not r[3]]; print('bad',bad)
os.makedirs('tfonts',exist_ok=True); css=[]; todo=[]
for k,n,w,o in R:
    for sub,f in o:
        u=re.search(r'url\((.*?)\)',f)[1]; fn=re.sub(r'\W','',n.lower())+'-'+sub+'.woff2'; todo.append((u,fn)); css.append(f.replace(u,fn))
with ThreadPoolExecutor(12) as P: list(P.map(lambda t: open('tfonts/'+t[1],'wb').write(get(t[0],True)),todo))
open('tfonts/tfonts.css','w').write('\n'.join(re.sub(r'\s+',' ',c) for c in css))
json.dump([[n,w,k,1 if any(s=='cyrillic' for s,_ in o) else 0] for k,n,w,o in R],open('tf.json','w'))
print(len(R),'cyr',sum(any(s=='cyrillic' for s,_ in o) for *_,o in R),'bytes',sum(os.path.getsize('tfonts/'+f) for f in os.listdir('tfonts')),len(todo)); print([f for f in os.listdir('tfonts') if os.path.getsize('tfonts/'+f)<500])
