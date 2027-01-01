import re,json,texts
p='/home/user/patternly/index.html'; s=open(p).read(); rd=lambda f:open(f).read()
old=re.search(r'<style id="pfn-style">.*?</style>\n<script id="pfn-src">.*?</script>\n',s,flags=re.S) # replaced in place: the order of the style layers matters
js=rd('core.js')+rd('core2.js')+rd('core3.js')+rd('ui.js').replace('%%TEXTS%%',json.dumps(texts.table(),ensure_ascii=False,separators=(',',':')))
b='<style id="pfn-style">\n'+rd('style.css')+'</style>\n<script id="pfn-src">\n(function(){\n  /* v842: Finish tools (computer editor): select an object, recolour / merge / tidy inside it, tidy brush. */\n'+js+'})();\n</script>\n'
i=old.start() if old else s.rindex('</body>'); s=s[:i]+b+s[old.end() if old else i:]
if "['finish'," not in s:
    a="    ['threads','<path d=\"M7 4h10M7 20h10\"/>"; assert s.count(a)==1
    j=s.index('\n',s.index(a)); s=s[:j]+""",\n    ['finish','<path d="m4 20 9.5-9.5M12 8l4 4"/><path d="M17.5 3.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9zM8 3.5l.6 1.4 1.4.6-1.4.6L8 7.5l-.6-1.4L6 5.5l1.4-.6zM19 14.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>']"""+s[j:]
    a='"pdr.close":"Close"}'; assert s.count(a)==1; s=s.replace(a,'"pdr.finish":"Finish",'+a)
s=re.sub(r"window\.PATTERNLY_BUILD='v\d+'","window.PATTERNLY_BUILD='v862'",s); open(p,'w').write(s)
