# swaps the weave code of the live page for weave.js
import sys,re,os
src,out,ver=sys.argv[1:4]; s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
i=s.index("// ── v890: a weave of its own"); j=s.index("function _fabricPattern(fr,fg,fb,cell){"); assert i<j<i+20000
s=s[:i]+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'weave.js')).read()+s[j:]
open(out,'w').write(s)
