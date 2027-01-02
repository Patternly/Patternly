# python3 -B build.py : puts the Pattern Assistant (engine from assistant.html, pla.js, pla.css, texts.py) into index.html
import re,json,texts
p='../../index.html'; s=open(p).read(); rd=lambda f:open(f).read()
eng=re.search(r'<script id="pa-engine" type="text/plain">(.*?)</script>',rd('../../assistant.html'),re.S).group(1)
b='<style id="pla-style">\n'+rd('pla.css')+'</style>\n<script id="pla-engine" type="text/plain">'+eng+'</script>\n<script id="pla-src">\n(function(){\n'+rd('pla.js').replace('%%TEXTS%%',json.dumps(texts.table(),ensure_ascii=False,separators=(',',':')))+'})();\n</script>\n'
old=re.search(r'<style id="pla-style">.*?</style>\n<script id="pla-engine".*?</script>\n<script id="pla-src">.*?</script>\n',s,re.S); i=old.start() if old else s.rindex('</body>')
open(p,'w').write(s[:i]+b+s[old.end() if old else i:])
