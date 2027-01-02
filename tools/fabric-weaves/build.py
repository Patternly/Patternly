import sys,re
src,out,ver=sys.argv[1:4]; s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
import os
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'weave.js')).read()
R("function _fabricPattern(fr,fg,fb,cell){\n",js+"function _fabricPattern(fr,fg,fb,cell){\n")
R("  if(_fabTiles.has(key)){ _fabTileKey=key; return _fabTiles.get(key); }\n","  const _kind=fabricKind(); if(_kind!=='a') return _fabWeave(_kind,fr,fg,fb,cell);   // v890\n  if(_fabTiles.has(key)){ _fabTileKey=key; return _fabTiles.get(key); }\n")
opts="".join('            <option value="m%d" data-eff="%d"   data-label="Tapestry canvas %d count">Tapestry canvas %d ct — %.1f st/cm</option>\n'%(n,n,n,n,n/2.54) for n in (10,12,13,14,18))
k='data-label="Linen 40 count (over 2)">Linen 40 ct — 7.9 st/cm</option>\n'
R(k,k+opts)
R("l:'Linen'};","l:'Linen', m:'Tapestry canvas'};")
R("htmlOut+=`<div class=\"fabric-group\">${groups[g]||''}</div>`;","htmlOut+=`<div class=\"fabric-group\"><i class=\"fab-sw\" data-k=\"${g}\"></i>${groups[g]||''}</div>`;")
R("  pop.innerHTML=htmlOut;\n","  pop.innerHTML=htmlOut;\n  // v890: a small picture of the weave, made when the list is opened for the first time\n  const pics=()=>pop.querySelectorAll('.fab-sw:empty').forEach(i=>i.appendChild(fabricSwatch(i.dataset.k)));\n")
R("    _fabricPaintSel();\n    pop.style.display='';","    _fabricPaintSel(); pics();\n    pop.style.display='';")
R("  _fabricPaintSel();\n  updateCartPreview();","  _fabricPaintSel(); if(viewMode==='realistic') render();\n  updateCartPreview();")
R(".fabric-item{padding:",".fab-sw{display:inline-block;width:26px;height:26px;border-radius:6px;overflow:hidden;margin-right:.5rem;box-shadow:0 0 0 1px rgba(128,128,128,.35)}.fab-sw canvas{display:block;width:100%;height:100%}.fabric-group{display:flex;align-items:center}\n.fabric-item{padding:")
R("if(QC.craft==='cross' && cnt) fs.fabricKey","if((QC.craft==='cross' || QC.craft==='needle') && cnt) fs.fabricKey")
R("  // ── STITCHES ─────────────────────────────────────────────────\n  for(let r=_edVR0()","  // v890: dark block lines are lost over the open holes of tapestry canvas, so they get a light line underneath\n  if(!SMALL && _weave>0 && !window._vdNoFab && !window._vdHideGrid && fabricKind()==='m'){\n    const gc=window._gc||{}, bs=gc.blockSize||10; ctx.strokeStyle='#fff'; ctx.lineWidth=(gc.blockLineW||1)*1.6*(window._edSharpK||1); ctx.beginPath();\n    for(let c=0;c<=COLS;c+=bs){ ctx.moveTo(c*CELL,0); ctx.lineTo(c*CELL,ROWS*CELL); } for(let r=0;r<=ROWS;r+=bs){ ctx.moveTo(0,r*CELL); ctx.lineTo(COLS*CELL,r*CELL); } ctx.stroke();\n  }\n  // ── STITCHES ─────────────────────────────────────────────────\n  for(let r=_edVR0()")
open(out,'w').write(s)
