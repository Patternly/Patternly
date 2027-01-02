import sys,re
src,out,ver=sys.argv[1:4]; s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
R("  if(!SMALL && _weave>0){\n","  if(!SMALL && _weave>0 && !window._vdNoFab){   // v889: the Fabric texture switch was never read (Cristian 2 Jan: \"it does not cahnge anything\")\n")
R('<div class="vd-label">Fabric texture</div>\n        <label class="vd-toggle">','<div class="vd-label">Fabric texture<small id="vd-fab-note" style="display:none;font-size:.68rem;color:var(--muted);line-height:1.3">Only in the Realistic view</small></div>\n        <label class="vd-toggle" id="vd-fab-sw">')
i=s.index("  // Render base, then apply overlay if needed\n  if(viewMode === 'realistic') renderRealistic();")
s=s[:i]+"  vdFabSync();\n"+s[i:]
R("function applySymbolOverlay(bwMode){","""// v889: only the Realistic view has a weave, so the switch rests in the others
function vdFabSync(){
  const e=document.getElementById('vd-fab'), on=viewMode==='realistic'; if(!e) return;
  e.disabled=!on; document.getElementById('vd-fab-sw').style.opacity=on?'':'.4';
  document.getElementById('vd-fab-note').style.display=on?'none':'block';
}

function applySymbolOverlay(bwMode){""")
R("function drawBackstitches(context, cellSize, only){\n","function drawBackstitches(context, cellSize, only){\n  if(window._vdHideBS && !only && context===ctx) return;   // v889: the Backstitches switch was never read; picture exports keep them\n")
R("    fabricColorHex=s.fabricColorHex;\n","    fabricColorHex=s.fabricColorHex; syncFabricPickers();   // v889: the colour button showed pink on white fabric\n")
R("setActiveColor(0);\nbuildPalette();\nbuildFabricSwatches();\n","setActiveColor(0);\nbuildPalette();\nbuildFabricSwatches();\nsyncFabricPickers();\n")
R("  e.disabled=!on;","  const sy=extViewMode==='symbols'?'colored':extViewMode==='bw'?'bw':'off';\n  document.querySelectorAll('#vd-sym-seg button').forEach(b=>b.classList.toggle('active',b.dataset.val===sy));\n  e.disabled=!on;")
open(out,'w').write(s)
