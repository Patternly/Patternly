import sys,re
src,out,ver=sys.argv[1:4]
s=open(src).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
a="  function sync(){ if(built && !on() && cur) open(''); }\n"
assert a in s
r(a,"""  /* v873 (Cristian 2 Jan: "we have plenty of space below, just add it there without pressing any button"): on computers the
     Grid View settings live in the Pattern panel. The same elements are moved, so every switch keeps its one piece of code; phones keep the sheet. */
  var gv=null;
  function gridView(){
    var v=on(), sb=$('sidebar'), vd=$('view-drawer'); if(!sb || !vd) return;
    if(!gv){ gv=document.createElement('section'); gv.id='pgv'; gv.setAttribute('data-pdr','pattern'); gv.innerHTML='<h3></h3>'; }
    if(v){
      if(!gv.parentNode){ vd.classList.remove('open'); [].slice.call(vd.children).forEach(function(e){ if(e.id!=='view-drawer-header') gv.appendChild(e); }); sb.appendChild(gv); }
      var b=$('view-btn'), t=b?b.textContent.replace(/\\s+/g,' ').trim():''; if(t && gv.firstChild.textContent!==t) gv.firstChild.textContent=t;
    } else if(gv.parentNode){ while(gv.children.length>1) vd.appendChild(gv.children[1]); gv.remove(); }
  }
  // anything that still presses the old Grid View button opens the panel instead
  document.addEventListener('click',function(e){
    if(!on() || !e.target.closest || !e.target.closest('#view-btn')) return;
    e.stopPropagation(); e.preventDefault(); if(cur!=='pattern') open('pattern'); if(gv) gv.scrollIntoView({block:'nearest'});
  },true);
  function sync(){ if(built && !on() && cur) open(''); if(built) gridView(); }
""")
r("    new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});\n    var mo=new MutationObserver(oneAtATime);","    gridView();\n    new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});\n    var mo=new MutationObserver(oneAtATime);")
r("try{ render(); }catch(e){} return r; }; window.plApplyLang._pdr=1;","try{ render(); gridView(); }catch(e){} return r; }; window.plApplyLang._pdr=1;")
r("b.style.background='#fff'; b.style.borderColor='#efe0e2'; b.style.color='var(--muted)';\n      });\n      btn.style.background='#fbe3e7'","b.style.background='#fff'; b.style.borderColor='#efe0e2'; b.style.color='var(--muted)'; b.classList.toggle('active',b===btn);\n      });\n      btn.style.background='#fbe3e7'")
k="/* v872: the whole tool bar stands"
Q="body:is(#_#_#_,.pdd-on) "
r(k,"/* v873: Grid View inside the Pattern panel */\n"+"\n".join([
"body.pdd-on #sidebar[data-pdr-g=\"pattern\"]>[data-pdr=\"pattern\"].pdr-flex{display:none!important}",
"body.pdd-on #sidebar[data-pdr-g=\"pattern\"]>#pgv{display:grid!important}"]+[Q+x for x in open('/home/claude/ed/gv/css.txt').read().strip().split('\n')])+"\n"+k)
open(out,'w').write(s)
