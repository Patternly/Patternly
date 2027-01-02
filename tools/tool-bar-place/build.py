import sys,re
src,out,ver=sys.argv[1:4]
s=open(src).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
# the class of the place is always on: it now belongs to the whole tool bar
r("var v=!off&&barPos===k; if(c.contains('pdb-'+k)!==v)","var v=barPos===k; if(c.contains('pdb-'+k)!==v)")
i=s.index("""    h+='<i class="dv"></i><button class="po" data-p="po\"""") if """    h+='<i class="dv"></i><button class="po" data-p="po\"""" in s else -1
if i>0:
    j=s.index("\n",i); print('po line',s[i:j][:60],'...',s[i:j][-80:]); s=s[:i].rstrip(' ')+s[j+1:]
r("if(b.getAttribute('data-o')){ barPos=b.getAttribute('data-o'); barSave(); sync(); return; }",
  "if(b.getAttribute('data-o')){ barPos=b.getAttribute('data-o'); barSave(true); barRoom(); if(window._paxFit && typeof fitZoomToView==='function') fitZoomToView(); renderDock(); var pb=pop.querySelector('[data-o=\"'+barPos+'\"]'); if(pb) pb.focus({preventScroll:true}); return; }   // v872: stays open too, the bar moves while you choose")
r("else if(a==='colours') colours();","else if(a==='look'){ e.stopPropagation(); showPick(false); popShow(popK==='po'?'':'po'); sync(); }\n      else if(a==='colours') colours();")
r("if(popK && !pop.contains(e.target) && !bar.contains(e.target)){","if(popK && !pop.contains(e.target) && !bar.contains(e.target) && !(e.target.closest&&e.target.closest('#pdd-dock [data-a=look]'))){")
r("""</span></button><span class="rc" id="pdd-rc"></span>';\n""","""</span></button><span class="rc" id="pdd-rc"></span>';\n    h+='<button data-a="look" class="look" title="'+esc(tx('pdb.pos')+' · '+tx('pdb.sty'))+'" aria-label="'+esc(tx('pdb.pos')+' · '+tx('pdb.sty'))+'">'+posIc(barPos)+'</button>';   // v872\n""")
r("cb.setAttribute('aria-pressed',cs?'true':'false'); }","cb.setAttribute('aria-pressed',cs?'true':'false'); }\n      var lk=dock.querySelector('[data-a=look]'); if(lk){ lk.classList.toggle('on',popK==='po'); lk.setAttribute('aria-expanded',popK==='po'?'true':'false'); }")
i=s.index("    // v838: too little room for all names: icons only"); j=s.index("    if(window.pdtPlace) window.pdtPlace();\n  }",i)
s=s[:i]+"""    /* v872 (Cristian 2 Jan: "it does not adapt to any one I choose"): the chosen place moves the whole tool bar, not only the options.
       b and t lie, l and r stand; the options sit between the bar and the fabric, menus open on the same side. */
    var pos=barPos, side=pos==='l'||pos==='r', ru=ca.classList.contains('rulers-on'), T=Math.round(r.top+(ru?22:0)+10), bottom=Math.max(12,Math.round(window.innerHeight-r.bottom+18)), B=window.innerHeight-bottom;
    var cx=Math.round(r.left+r.width/2), aw=r.width-16, L=Math.round(r.left+(ru?26:0)+10), R=Math.round(r.left+ca.clientWidth-10), D=dock.style, O=opts.style, K=pick.style, P=pop.style;
    var zb=$('pdt-zoom'), zh=zb&&zb.offsetWidth?zb.offsetHeight:0; if(pos==='r'&&zh) B-=zh+10;   // the zoom box keeps its corner
    [dock,opts,pick].forEach(function(e){ e.classList.toggle('v',side); });
    // v838: too little room for all names: icons only, then without the last colours, then two rows; never over the side panels
    dock.classList.remove('t1','t2','t3'); D.maxWidth=D.top=D.bottom='';
    ['t1','t2','t3'].forEach(function(k){ if(side?dock.offsetHeight>B-T:dock.offsetWidth>aw) dock.classList.add(k); });
    if(!side) D.maxWidth=aw+'px';
    var dw=dock.offsetWidth, dh=dock.offsetHeight||66, mid=function(h){ return Math.round(Math.max(T,(T+B-h)/2)); };
    if(side){ D.left=(pos==='l'?L:R-dw)+'px'; D.top=mid(dh)+'px'; D.bottom='auto'; }
    else { D.left=cx+'px'; if(pos==='t'){ D.top=T+'px'; D.bottom='auto'; } else D.bottom=bottom+'px'; }
    var isB=opts.classList.contains('bar'); opts.classList.remove('s1','s2','s3','s4'); O.maxWidth=O.top=O.bottom=O.left='';
    if(side){ if(opts.offsetHeight>B-T) opts.classList.add('s2'); O.left=(pos==='l'?L+dw+8:R-dw-8-opts.offsetWidth)+'px'; O.top=mid(opts.offsetHeight)+'px'; O.bottom='auto'; }
    else {
      O.left=cx+'px'; if(pos==='t'){ O.top=(T+dh+10)+'px'; O.bottom='auto'; } else O.bottom=(bottom+dh+10)+'px';
      if(isB) ['s1','s2','s3','s4'].forEach(function(k){ if(opts.offsetWidth>aw) opts.classList.add(k); }); O.maxWidth=aw+'px';
    }
    var oh=opts.offsetHeight, ow=opts.offsetWidth, H=window.innerHeight;
    // a menu opens beside the button it belongs to, past the bar (and past the options when they belong to it)
    function menu(S,el,q,past){
      var w=el.offsetWidth, h=el.offsetHeight, x, y;
      if(side){ var e=dw+8+(past&&ow?ow+8:0); x=pos==='l'?L+e:R-e-w; y=q.top+q.height/2-h/2; }
      else { x=q.left+q.width/2-w/2; var g=dh+10+(past&&oh?oh+8:0); y=pos==='t'?T+g:H-bottom-g-h; }
      S.left=Math.round(Math.max(8,Math.min(window.innerWidth-8-w,x)))+'px'; S.top=Math.round(Math.max(8,Math.min(H-12-h,y)))+'px'; S.bottom='auto';
    }
    if(popK){ var pb=popK==='po'?dock.querySelector('[data-a=look]'):bar.querySelector('[data-p="'+popK+'"]'); if(pb) menu(P,pop,pb.getBoundingClientRect(),true); }
    if(pick.classList.contains('open')) menu(K,pick,dock.querySelector('[data-a=add]').getBoundingClientRect(),false);
"""+s[j:]
# zoom box: lift it only over a bar that lies at the bottom
r("if(dk && dk.offsetWidth){ var dr=dk.getBoundingClientRect();","if(dk && dk.offsetWidth && !/(^| )pdb-[tlr]( |$)/.test(document.body.className)){ var dr=dk.getBoundingClientRect();")
# room for the bar on its side
i=s.index("body:is(#_#_#_#_,.pdd-on.pdb-off,.pdd-on.pdb-t"); j=s.index("body:is(#_#_#_,.pdd-on) #pdd-opts.v{transform:none}",i)
P="body:is(#_#_#_#_,.pdd-on.pdb-%s) #canvas-area%s{padding:%s!important}\n"; css="body:is(#_#_#_#_,.pdd-on.pdb-off) #canvas-area{padding-bottom:96px!important}\n"
for off in('','.pdb-off'):
    a,b=(150,210) if not off else (98,110)
    css+=P%('t'+off,'','%dpx 24px 64px'%a)+P%('t'+off,'.rulers-on','%dpx 24px 64px 50px'%(a+22))
    css+=P%('l'+off,'','24px 24px 64px %dpx'%b)+P%('l'+off,'.rulers-on','46px 24px 64px %dpx'%(b+26))
    css+=P%('r'+off,'','24px %dpx 64px 24px'%b)+P%('r'+off,'.rulers-on','46px %dpx 64px 50px'%b)
s=s[:i]+css+s[j:]
k="body:is(#_#_#_,.pdd-on) #pdd-dock .pti{width:26px;height:26px}"
Q="body:is(#_#_#_,.pdd-on) "
r(k,k+"\n/* v872: the whole tool bar stands on the left or right; its last button opens Position and Style */\n"+"\n".join(Q+x for x in [
"#pdd-dock button.look:not(.rc *){min-width:36px;width:36px;padding:0;flex:none}",
"#pdd-dock button.look svg{width:21px;height:21px}",
":is(#pdd-dock,#pdd-pick,#pdd-opts).v{transform:none}",
"#pdd-pick{transform:none}",
"#pdd-dock.v{flex-direction:column;padding:8px 7px}",
"#pdd-dock.v button:not(.rc *){width:66px;min-width:0;height:52px;padding:4px 2px;flex:none}",
"#pdd-dock.v button>span:not(.sw){max-width:62px}",
"#pdd-dock.v .dv{width:38px;height:1px;margin:6px 0}",
"#pdd-dock.v .rc{flex-direction:column;margin:-9px 0 0;padding:0 0 5px}",
"#pdd-dock.v .rc button{margin:-9px 0 0}",
"#pdd-dock.v .rc button:first-child{margin:0}",
"#pdd-dock.v button.look:not(.rc *){width:42px;height:36px}",
"#pdd-dock.v.t1 button:not(.rc *){width:46px;height:42px}",
"#pdd-dock.v.t1 button.look:not(.rc *){height:34px}",
"#pdd-opts.v #pdb .cx{grid-column:1/-1;justify-self:center}",
"#pdd-opts.v .ob span{display:none}",
"#pdd-opts.v .ob svg{width:20px;height:20px}",
"#pdd-dock.v.t3{display:grid;grid-template-columns:auto auto;justify-items:center;align-items:center}",
]))
for a,b in [('keeps it at the bottom of the fabric','keeps it in the tool bar'),('le garde en bas de la toile','le garde dans la barre'),('behält es unten am Stoff','behält es in der Leiste'),('houdt het onderaan de stof','houdt het in de balk'),('оставляет его внизу канвы','оставляет его на панели инструментов'),('залишає його внизу канви','залишає його на панелі інструментів'),('la deja abajo de la tela','la deja en la barra de herramientas'),('lo tiene in fondo alla tela','lo tiene nella barra degli strumenti')]: r(a,b)
r("ob.innerHTML=GEAR+esc(lbl);","ob.innerHTML=GEAR+'<span>'+esc(lbl)+'</span>'; ob.title=lbl; ob.setAttribute('aria-label',lbl);")
open(out,'w').write(s)
