# tracker start cards (step 1) and knitting pictures in dark mode (step 2): build.py SRC OUT vN 1|2
import sys,re
src,out,ver,step=sys.argv[1:5]; s=open(src).read()
def rep(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
B='html.pws body:not(.ptly-appui):not(.plsx-on) #trk-source'
if step=='1':
    # .trk-card has min-width:290px, wider than a grid column: the cards lay over each other
    rep(B+' .trk-card{text-align:left!important;',B+' .trk-card{min-width:0!important;text-align:left!important;')
    rep(B+':not([style*=none]){display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;',B+':not([style*=none]){display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;')
    rep('@media (max-width:1100px){ '+B+':not([style*=none]){grid-template-columns:repeat(2,minmax(0,1fr))!important} }','@media (max-width:1180px){ '+B+':not([style*=none]){grid-template-columns:repeat(3,minmax(0,1fr))!important} }\n@media (max-width:860px){ '+B+':not([style*=none]){grid-template-columns:repeat(2,minmax(0,1fr))!important} }')
    rep(B+' .trk-card h3{',B+' .pls-beta{margin-left:0!important}\n'+B+' .trk-card h3{')
    rep('#trk-src-knit .trk-card-icon svg{width:1.6rem;height:1.6rem;fill:none;stroke:var(--lp-red,#8B1A2B);stroke-width:1.7;','#trk-src-knit .trk-card-icon svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;')
else:
    # `background:` in the dark rule also reset the picture's size and position
    rep('body.dark #knc .kn-card .im,body.dark #knc .kn-pill,body.dark #knc .kn-ctr button:not(.plus){background:#262626}','body.dark #knc .kn-card .im,body.dark #knc .kn-pill,body.dark #knc .kn-ctr button:not(.plus){background-color:#262626}')
open(out,'w').write(s)
