import sys,re
src,out,ver=sys.argv[1:4]; s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
i=s.index("function renderPattern() {"); a=s.index("  // grid lines\n  if(!window._vdHideGrid){",i); b=s.index("  drawBackstitches(ctx, CELL);",a)
g=s[a:b]; s=s[:a]+"  edGridLines();\n"+s[b:]
s=s[:i]+"// v880: the grid of the flat view as its own step, so B&W Symbols can draw it again on its white cells\nfunction edGridLines(){\n"+g+"}\n"+s[i:]
k="      ctx.fillRect(c*CELL, r*CELL, CELL, CELL);\n    ctx.fillStyle = '#111';\n  }\n"; assert s.count(k)==1
s=s.replace(k,"      ctx.fillRect(c*CELL, r*CELL, CELL, CELL);\n    edGridLines();   // v880 (Cristian 2 Jan: \"grid missing on b&W with symbols\"): the white cells had covered it\n    ctx.fillStyle = '#111';\n  }\n")
k="      ctx.fillText(sym+'\\uFE0E', cx, cy);\n    }\n  }\n}\n"; assert s.count(k)==1
s=s.replace(k,k[:-2]+"  if(bwMode){ drawBackstitches(ctx, CELL); drawKnots(ctx, CELL); }   // covered by the white cells as well\n}\n")
open(out,'w').write(s)
