import sys,re
src,out,ver=sys.argv[1:4]; s=open(src).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
Q="body:is(#_#_#_,.pdd-on) #pdd-opts.v "
k="/* v873: Grid View inside the Pattern panel */"
r(k,"/* v879 (Cristian 2 Jan: \"on left and right make it in one line as well\"): standing options are one column, as wide as the tool bar */\n"+"\n".join(Q+x for x in [
"#pdb{display:flex;flex-direction:column;align-items:center;gap:3px;width:66px}",
"#pdb .dv{width:38px;margin:4px 0}",
"#pdb .sg{width:66px;padding:2px}",
"#pdb .sg button{min-width:0;font-size:.7rem;padding:0 2px;letter-spacing:-.01em}",
"#pdb .sy{min-width:52px;padding:0 6px;gap:3px}",
"#pdb .sz{flex-direction:column;gap:2px}",
"#pdb .lb{max-width:66px;overflow:hidden;text-overflow:ellipsis}",
])+"\n"+k)
n=s.count("210px!important}"); s=re.sub(r"(body:is\(#_#_#_#_,\.pdd-on\.pdb-[lr]\) #canvas-area(?:\.rulers-on)?\{padding:[^}]*?)\b(210|236)px",lambda m:m.group(1)+str(int(m.group(2))-20)+'px',s)
open(out,'w').write(s)
