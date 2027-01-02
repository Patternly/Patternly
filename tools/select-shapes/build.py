# puts the selection panel, its style, texts and wiring into index.html (run from this folder)
import re,json,texts
p='/home/user/patternly/index.html'; s=open(p,encoding='utf8').read(); rd=lambda f:open(f,encoding='utf8').read()
i=s.index('    <div id="select-panel"'); j=s.index('\n    </div>\n',i)+len('\n    </div>\n'); s=s[:i]+rd('select-panel.html')+s[j:]
s=re.sub(r'<style id="pse-style">.*?</style>\n<script id="pse-src">.*?</script>\n','',s,flags=re.S)
b='<style id="pse-style">\n'+rd('pse.css')+'</style>\n<script id="pse-src">\n(function(){\n  /* v876: selection panel, the small bar on the chart (selection and shapes), 8 languages */\n'+rd('pse.js').replace('%%TEXTS%%',json.dumps(texts.table(),ensure_ascii=False,separators=(',',':')))+'})();\n</script>\n'
i=s.index('<style id="pfn-style">'); s=s[:i]+b+s[i:]; open(p,'w',encoding='utf8').write(s)
