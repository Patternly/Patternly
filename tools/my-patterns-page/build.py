import sys,re,os
src,out,ver=sys.argv[1:4]; here=os.path.dirname(os.path.abspath(__file__)); s=open(src).read()
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%ver,s,count=1)
css=open(here+'/wl.css').read().replace('W:not(.dark)','html.pws body.pwl-on:not(.dark):not(.ptly-appui):not(.plsx-on)'); css=re.sub(r'(^|[\n{}])W ',r'\1html.pws body.pwl-on:not(.ptly-appui):not(.plsx-on) ',css)
js=open(here+'/wl.js').read()
# the shared menu closes on any click that is not on a menu button: let it know the new ones
a="if(e.target.closest && e.target.closest('.pj-menu-btn')) return;"; assert s.count(a)==1; s=s.replace(a,"if(e.target.closest && e.target.closest('.pj-menu-btn,[data-g=menu]')) return;")
a="    openTracker();\n    trkPendingName=nm;\n    await trkHandleChartOxs(file);"; assert s.count(a)==1
s=s.replace(a,"    await openTracker();   // v878: it may ask the server about Plus first; loading at the same time left the design hidden behind the Tracker's home\n    if(!document.body.classList.contains('tracker-mode')) return;\n    await trkChooseSource('other');   // the same door as an upload: same limits, no kit left over from before\n    const cs=document.querySelector('#trk-upload .trk-cards:not(#trk-source):not(#trk-newpat)');\n    if(!cs || cs.style.display==='none') return;   // a limit was shown\n    trkPendingName=nm;\n    await trkHandleChartOxs(file);\n    if(trackerGrid && document.getElementById('trk-exact-continue').style.display!=='none') await trkExactContinue();")
i=s.index('<style id="pwh-style">'); i=s.index('</style>',i)+8
s=s[:i]+'\n<style id="pwl-style">\n'+css+'</style>'+s[i:]
j=s.rindex('</body>'); s=s[:j]+'<script id="pwl-src">\n'+js+'</script>\n'+s[j:]
open(out,'w').write(s)
