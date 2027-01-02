import sys,re
src,out,ver=sys.argv[1:4]; s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
R("cells:40, cellmm:2.5, overlap:3, margins:12,","cells:40, cellmm:2.5, overlap:0, margins:12,")
R("if(EXP.tilemode==='cells' && +EXP.cells===30){ EXP.cells=40; }",
"// v883 (Cristian 2 Jan: 3-4 repeated rows \"get messy for some people\"): pages no longer repeat rows unless\n// asked for. The old default (3) was saved with every other choice, so it is cleared once; 5 was a choice.\nif(!EXP.ovl){ if(+EXP.overlap===3) EXP.overlap=0; EXP.ovl=1; }\nif(EXP.tilemode==='cells' && +EXP.cells===30){ EXP.cells=40; }")
R('<div class="xp-label">Page Overlap</div>','<div class="xp-label">Repeat rows between pages</div>')
R('<button data-v="0">None</button><button data-v="3" class="active">3</button><button data-v="5">5</button>\n        </div>',
  '<button data-v="0" class="active">Off</button><button data-v="3">3</button><button data-v="5">5</button>\n        </div>\n        <div class="xp-desc">Prints the last rows and columns of a page again, shaded, on the next page to help you line them up.</div>')
R("     'The shaded areas on chart pages indicate overlap regions between pages.',","     ...(L.o>0?['The shaded areas on chart pages repeat the edge of the page before.']:[]),",2)
R("EXP.overlap>0 ? `Overlap areas (shaded, ${L.o} cells) help you align pages when stitching.` : 'Pages tile edge-to-edge with no overlap.'",
  "L.o>0 ? `The first ${L.o} shaded rows or columns are repeated to help you line up the pages.` : 'Each page starts where the one before it ends. No stitch is printed twice.'",2)
open(out,'w').write(s)
