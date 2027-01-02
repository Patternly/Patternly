# side panels redesign: build.py SRC OUT vN  (replaces an older pnl block if there is one)
import sys,re,os
src,out,ver=sys.argv[1:4]; d=os.path.dirname(os.path.abspath(__file__)); s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
s=re.sub(r'<style id="pnl-style">.*?</style>\n<script id="pnl-src">.*?</script>\n','',s,flags=re.S)
css=open(d+'/pnl.css').read().replace('v9xx',ver)
head,body=css.split('*/',1); css=head.replace('@P =','P =')+'*/'+body.replace('@P','body:is(#_#_#_,.pdd-on) #sidebar#sidebar')
css=re.sub(r'(\d\.\d)00\b',r'\1',css); js=open(d+'/pnl.js').read().replace('v9xx',ver)
i=s.rindex('</body>'); s=s[:i]+'<style id="pnl-style">\n'+css+'</style>\n<script id="pnl-src">\n'+js+'</script>\n'+s[i:]
open(out,'w').write(s)
