# Puts the Text tool into index.html. Usage: build.py IN OUT vNNN  (data.json, tf.json, i18n.json come from data.py, tf.py, i18n.py)
import re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda n:open(os.path.join(H,n),encoding='utf-8').read()
s=open(sys.argv[1],encoding='utf-8').read()
def cut(a,b,new=''):
    global s
    assert s.count(a)==1,(s.count(a),a); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
if 'id="ptx-src"' in s:   # refresh only
    s=re.sub(r'<style id="ptx-style">.*?</style>\n','',s,flags=re.S); s=re.sub(r'<script id="ptx-src">.*?</script>\n','',s,flags=re.S)
else:
    i=s.index('<div id="text-panel-inner"'); j=s.index('</div><!-- /text-panel-inner -->'); s=s[:i]+'<div id="text-panel-inner" style="display:none">'+s[j:]
    cut('<!-- ── TEXT POPUP','<!-- Coming-soon notice for the Stitch')
    cut('// ── Text tool state (declared early','const canvas = document.getElementById(\'grid-canvas\');')
    sub("  if(typeof drawTextOverlay === 'function') drawTextOverlay();\n",'')
    sub("if(tool==='text'){ updateTextPreview(); updateTpColorSwatch(); } }","} if(window.PTX && PTX.open){ if(tool==='text') PTX.open(); else PTX.leave(); }   // v865: the Text tool lives in ptx-src")
    cut('// ── TEXT EFFECTS SYSTEM ──',"let ccMode = 'brush';")
    k=s.index('const PIXEL_FONT = {'); a=s.rindex('// ─────',0,s.rindex('// TEXT TO STITCH TOOL',0,s.rindex('// TEXT TO STITCH TOOL',0,k))); m=s.index('// FLOATING QUICK BAR',k); b=s.rindex('// ─────',0,m); s=s[:a]+s[b:]
    sub("b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99990;background:#fff;border-top","b.className='plab-bar'; b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99990;background:#fff;border-top")
    L=s.split('\n'); out=[]
    for l in L:
        if len(l)<3000 and l.startswith('body') and re.search(r'#tp-|\.tp-effect',l): continue
        if len(l)<3000 and l.startswith('body'):
            l=l.replace(':is(#text-panel-inner,#confetti-panel)','#confetti-panel')
            if re.match(r'body\S* #tools-drawer #text-panel-inner :is\(span,label\)',l): continue
            l=re.sub(r',body:is\(#_#_#_,\.pdd-on\) #tools-drawer #text-panel-inner :is\(span,label\)\[style\*="font-size:\.7"\]','',l)
            if l in('body:not(.app-mode) #text-panel,','body:not(.app-mode) #text-commit-bar,'): continue
        l=l.replace(',body:is(.ptly-appui,.plw-ph).app-mode #text-commit-bar','') if len(l)<3000 else l
        out.append(l)
    s='\n'.join(out)
P='body:is(#_#_#_,.app-mode) #tools-drawer #text-panel-inner.ptx'
def strong(c):   # the drawer has strong general rules for buttons and fields: the panel's own rules must win
    o=[]
    for l in c.split('\n'):
        if l.startswith(('/*','@','#ptx','body.app-mode','body.ptx')) or '.ptx' not in l: o.append(l); continue
        def f(m):
            q,d=m.group(1),m.group(2)
            if re.match(r'^(body[.\w-]* )?\.ptx$',q) or re.search(r'canvas$',q): 
                return re.sub(r'(^|[ ,])\.ptx(?![-\w])',lambda x:x.group(1)+'#text-panel-inner.ptx',q)+'{'+d+'}'
            q=re.sub(r'^body(\.[\w.-]+)? ?(#tools-drawer )?\.ptx',lambda x:'body'+(x.group(1) or '')+P[4:],re.sub(r'^(#tools-drawer )?\.ptx',P,q)) ; q=re.sub(r',(#tools-drawer )?\.ptx',','+P,q)
            d=';'.join(x if x.startswith(('--','transition')) or '!important' in x else x+'!important' for x in d.split(';') if x)
            return q+'{'+d+'}'
        o.append(re.sub(r'([^{}]+)\{([^{}]*)\}',f,l))
    return '\n'.join(o)
js='<style id="ptx-style">\n'+strong(rd('ui.css'))+'</style>\n<script id="ptx-src">\nwindow.PTX_DATA='+rd('data.json').strip()+';\nwindow.PTX_FONTS='+rd('tf.json').strip()+';\nwindow.PTX_I18N='+rd('i18n.json').strip()+';\n'+rd('engine.js')+rd('ui.js')+'</script>\n'
assert js.count('</script')==1
i=s.rindex('</body>'); s=s[:i]+js+s[i:]
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%sys.argv[3],s)
open(sys.argv[2],'w',encoding='utf-8').write(s)
