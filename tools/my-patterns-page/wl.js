(function(){
  /* v878: My Patterns on the website. The newest design big, the next two beside it, every way to start in one bar.
     Everything presses the functions the old page already had; "All my patterns" shows the old grid (select, list view, account designs). Phone app unchanged. */
  var S={
    en:{hi:"Welcome back",first:"Start your first pattern",work:"You were working on",st:"{c} × {r} stitches",size:"{w} × {h} cm on {n} count",saved:"Saved {t}",go:"Carry on",track:"Track it",all:"All my patterns",hide:"Hide all patterns",ph:"From a photo",bl:"Blank canvas",fi:"Open a file",qr:"QR code",kit:"Track a kit",dt:"Turn a photo into a pattern",ds:"Drop a picture here or choose one",ch:"Choose a photo",cnt:"{n} of {c} designs",more:"More options",un:"Untitled"},
    fr:{hi:"Bon retour",first:"Commencez votre premier modèle",work:"Vous travailliez sur",st:"{c} × {r} points",size:"{w} × {h} cm en {n} ct",saved:"Enregistré {t}",go:"Continuer",track:"Suivre",all:"Tous mes modèles",hide:"Masquer les modèles",ph:"Depuis une photo",bl:"Toile vierge",fi:"Ouvrir un fichier",qr:"Code QR",kit:"Suivre un kit",dt:"Transformer une photo en modèle",ds:"Déposez une image ici ou choisissez-en une",ch:"Choisir une photo",cnt:"{n} modèles sur {c}",more:"Plus d'options",un:"Sans titre"},
    de:{hi:"Willkommen zurück",first:"Starte dein erstes Muster",work:"Daran hast du gearbeitet",st:"{c} × {r} Stiche",size:"{w} × {h} cm bei {n} ct",saved:"Gespeichert {t}",go:"Weitermachen",track:"Verfolgen",all:"Alle meine Muster",hide:"Muster ausblenden",ph:"Aus einem Foto",bl:"Leere Leinwand",fi:"Datei öffnen",qr:"QR-Code",kit:"Set verfolgen",dt:"Mach aus einem Foto ein Muster",ds:"Bild hierher ziehen oder auswählen",ch:"Foto auswählen",cnt:"{n} von {c} Designs",more:"Weitere Optionen",un:"Ohne Titel"},
    nl:{hi:"Welkom terug",first:"Begin je eerste patroon",work:"Je was bezig met",st:"{c} × {r} steken",size:"{w} × {h} cm op {n} ct",saved:"{t} opgeslagen",go:"Verdergaan",track:"Volgen",all:"Al mijn patronen",hide:"Patronen verbergen",ph:"Van een foto",bl:"Leeg canvas",fi:"Bestand openen",qr:"QR-code",kit:"Pakket volgen",dt:"Maak van een foto een patroon",ds:"Sleep een foto hierheen of kies er een",ch:"Kies een foto",cnt:"{n} van {c} ontwerpen",more:"Meer opties",un:"Naamloos"},
    ru:{hi:"С возвращением",first:"Создайте первую схему",work:"Вы работали над",st:"{c} × {r} крестиков",size:"{w} × {h} см на канве {n} ct",saved:"Сохранено {t}",go:"Продолжить",track:"Отслеживать",all:"Все мои схемы",hide:"Скрыть схемы",ph:"Из фото",bl:"Пустая канва",fi:"Открыть файл",qr:"QR-код",kit:"Отслеживать набор",dt:"Превратите фото в схему",ds:"Перетащите картинку сюда или выберите её",ch:"Выбрать фото",cnt:"{n} из {c} дизайнов",more:"Другие действия",un:"Без названия"},
    uk:{hi:"З поверненням",first:"Створіть першу схему",work:"Ви працювали над",st:"{c} × {r} хрестиків",size:"{w} × {h} см на канві {n} ct",saved:"Збережено {t}",go:"Продовжити",track:"Відстежувати",all:"Усі мої схеми",hide:"Сховати схеми",ph:"З фото",bl:"Порожня канва",fi:"Відкрити файл",qr:"QR-код",kit:"Відстежувати набір",dt:"Перетворіть фото на схему",ds:"Перетягніть зображення сюди або виберіть його",ch:"Вибрати фото",cnt:"{n} із {c} дизайнів",more:"Інші дії",un:"Без назви"},
    es:{hi:"Hola de nuevo",first:"Empieza tu primer patrón",work:"Estabas trabajando en",st:"{c} × {r} puntadas",size:"{w} × {h} cm en {n} ct",saved:"Guardado {t}",go:"Continuar",track:"Seguir",all:"Todos mis patrones",hide:"Ocultar patrones",ph:"Desde una foto",bl:"Lienzo en blanco",fi:"Abrir un archivo",qr:"Código QR",kit:"Seguir un kit",dt:"Convierte una foto en un patrón",ds:"Suelta una imagen aquí o elige una",ch:"Elegir una foto",cnt:"{n} de {c} diseños",more:"Más opciones",un:"Sin título"},
    it:{hi:"Bentornato",first:"Inizia il tuo primo schema",work:"Stavi lavorando a",st:"{c} × {r} punti",size:"{w} × {h} cm su {n} ct",saved:"Salvato {t}",go:"Continua",track:"Segui",all:"Tutti i miei schemi",hide:"Nascondi gli schemi",ph:"Da una foto",bl:"Tela vuota",fi:"Apri un file",qr:"Codice QR",kit:"Segui un kit",dt:"Trasforma una foto in uno schema",ds:"Trascina qui un'immagine o scegline una",ch:"Scegli una foto",cnt:"{n} di {c} design",more:"Altre opzioni",un:"Senza titolo"}
  };
  var I={ph:'<rect x="3.500" y="4" width="17" height="16" rx="3"/><circle cx="9" cy="9.500" r="1.600"/><path d="m4 17 5-4.500 4 3.500 3-2.500 4.500 4"/>',bl:'<path d="m4 20 1.200-4.500L16.500 4.200a1.700 1.700 0 0 1 2.400 0l.9.9a1.700 1.700 0 0 1 0 2.400L8.500 18.800z"/>',fi:'<path d="M13.500 3.500H7A1.500 1.500 0 0 0 5.500 5v14A1.500 1.500 0 0 0 7 20.500h10a1.500 1.500 0 0 0 1.500-1.500V8.500zM13.500 3.500v5h5"/>',qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v2M14 20h2M19 19h1v1"/>',kit:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.500 12.200 2.500 2.500 4.800-5.200"/>',dots:'<path d="M12 6v.01M12 12v.01M12 18v.01" stroke-width="2.800"/>',dn:'<path d="m6 9 6 6 6-6"/>'};
  function $(i){ return document.getElementById(i); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function lang(){ var l=''; try{ l=localStorage.getItem('pl_lang')||''; }catch(e){} l=(l||document.documentElement.lang||'en').slice(0,2); return S[l]?l:'en'; }
  function tx(k,o){ var s=S[lang()][k]; for(var x in o) s=s.replace('{'+x+'}',o[x]); return s; }
  function ic(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'; }
  function web(){ var c=document.body.classList; return document.documentElement.classList.contains('pws')&&!c.contains('ptly-appui')&&!c.contains('plsx-on'); }
  function ago(ts){
    if(!ts) return ''; var d=(ts-Date.now())/1000, a=Math.abs(d), l=lang();
    try{ if(a<604800){ var f=new Intl.RelativeTimeFormat(l,{numeric:'auto'}); return a<60?f.format(0,'second'):a<3600?f.format(Math.round(d/60),'minute'):a<86400?f.format(Math.round(d/3600),'hour'):f.format(Math.round(d/86400),'day'); }
      return new Intl.DateTimeFormat(l==='en'?'en-GB':l,{day:'numeric',month:'long',year:new Date(ts).getFullYear()===new Date().getFullYear()?undefined:'numeric'}).format(ts); }catch(e){ return pjTimeAgo(ts); }
  }
  var box, page, pics={};
  // whole-number enlargement first, so the browser only ever shrinks it: squares stay even and sharp
  function pic(d){
    var k=d.id+'|'+d.savedAt+'|'+d.cols+'x'+d.rows; if(pics[d.id]&&pics[d.id].k===k) return pics[d.id].c;
    var t=pjMakeThumb(d), z=Math.max(1,Math.ceil(1000/Math.max(t.width,t.height))), c=document.createElement('canvas'), x;
    c.width=t.width*z; c.height=t.height*z; x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(t,0,0,c.width,c.height); pics[d.id]={k:k,c:c}; return c;
  }
  function fill(){   // show the whole design; fill the frame only when that cuts off very little
    box.querySelectorAll('.im canvas').forEach(function(c){ var f=c.parentNode, a=f.clientWidth/f.clientHeight, b=c.width/c.height; if(a) f.classList.toggle('cv',Math.min(a/b,b/a)>.78); });
  }
  function list(){ return pjLoadAll().slice().sort(function(a,b){ return (b.savedAt||0)-(a.savedAt||0); }); }
  function cloud(){ return document.querySelectorAll('#pj-grid .pj-cloud').length; }
  function render(){
    if(!box) return; var v=web(); document.body.classList.toggle('pwl-on',v); if(!v||(typeof _pjReady!=='undefined'&&!_pjReady)) return;
    var L=list(), n=L.length, cl=cloud(), d=L[0], cap=pjSlotCap(), h;
    var st=n?'on':cl?'cloud':'empty'; page.setAttribute('data-pwl',st); if(st==='cloud') page.classList.add('pwl-all'); else if(st==='empty') page.classList.remove('pwl-all');
    h='<div class="hd"><h1>'+esc(tx(n||cl?'hi':'first'))+'</h1>'+(n?'<span class="mu">'+esc(tx('cnt',{n:n,c:cap}))+'</span>':'')+'</div>';
    var nw=function(x){ return '<button type="button" class="cd nw'+(x?' xl':'')+'" data-g="ph">'+ic('ph')+'<b>'+esc(tx('dt'))+'</b><span>'+esc(tx('ds'))+'</span>'+(x?'<span class="bt go">'+esc(tx('ch'))+'</span>':'')+'</button>'; };
    if(n){
      var fc=(d.settings&&+d.settings.fabricCount)||14, cm=function(s){ return (Math.round(s/fc*25.4)/10).toLocaleString(lang()); };
      h+='<div class="gr"><div class="cd big"><button type="button" class="im" data-g="open" data-i="0" tabindex="-1" aria-hidden="true"></button><div class="tx"><em>'+esc(tx('work'))+'</em><h2>'+esc(d.name||tx('un'))+'</h2><div class="mu">'+esc(tx('st',{c:d.cols||'?',r:d.rows||'?'}))+'<br>'+(d.cols&&d.rows?esc(tx('size',{w:cm(d.cols),h:cm(d.rows),n:fc}))+'<br>':'')+esc(tx('saved',{t:ago(d.savedAt)}))+'</div>'
        +'<div class="ac"><button type="button" class="bt go" data-g="open" data-i="0">'+esc(tx('go'))+'</button><button type="button" class="bt" data-g="track" data-i="0">'+esc(tx('track'))+'</button><button type="button" class="bt ic" data-g="menu" data-i="0" title="'+esc(tx('more'))+'" aria-label="'+esc(tx('more'))+'">'+ic('dots')+'</button></div></div></div><div class="sd">';
      L.slice(1,3).forEach(function(o,i){ h+='<div class="cd o" data-g="open" data-i="'+(i+1)+'"><span class="im"></span><button type="button" class="nm" data-g="open" data-i="'+(i+1)+'"><b>'+esc(o.name||tx('un'))+'</b><span class="mu">'+(o.cols||'?')+' × '+(o.rows||'?')+'<br>'+esc(ago(o.savedAt))+'</span></button><button type="button" class="mn" data-g="menu" data-i="'+(i+1)+'" title="'+esc(tx('more'))+'" aria-label="'+esc(tx('more'))+'">'+ic('dots')+'</button></div>'; });
      if(n<3) h+=nw();
      h+='<button type="button" class="cd al" data-g="all" aria-expanded="false"><span></span>'+ic('dn')+'</button></div></div>';
    } else if(!cl) h+=nw(1);
    h+='<div class="cd mk">'+['ph','bl','fi','qr','kit'].map(function(k){ return '<button type="button" class="'+(k==='ph'?'r':'')+'" data-g="'+k+'">'+ic(k)+'<span>'+esc(tx(k))+'</span></button>'; }).join('')+'</div>';
    box._l=L; if(box._h!==h){ box._h=h; box.innerHTML=h; }
    box.querySelectorAll('.im').forEach(function(f,i){ var c; try{ c=pic(L[i]); }catch(e){ return; } if(f.firstChild!==c){ f.textContent=''; f.appendChild(c); } });
    for(var k in pics) if(!L.slice(0,3).some(function(o){ return o.id===k; })) delete pics[k];
    allText(); fill();
  }
  function allText(){ var b=box.querySelector('.al'); if(!b) return; var o=page.classList.contains('pwl-all'), n=(box._l||[]).length+cloud(); b.setAttribute('aria-expanded',o); b.firstChild.textContent=o?tx('hide'):tx('all')+' ('+n+')'; }
  function track(d){
    pjGuardedLeave(function(){ pjLoadIntoEditor(d); enterEditor(); $('xp-track').click(); });
  }
  function go(e){
    var b=e.target.closest('[data-g]'); if(!b) return; var g=b.getAttribute('data-g'), d=(box._l||[])[+b.getAttribute('data-i')];
    if(g==='open') pjOpenProject(d.id);
    else if(g==='menu'){ e.stopPropagation(); var m=$('pj-card-menu'); if(m.classList.contains('open')&&pjMenuId===d.id) pjCardMenuClose(); else pjCardMenuOpen(d.id,b); }
    else if(g==='track') track(d);
    else if(g==='all'){ var o=page.classList.toggle('pwl-all'); if(!o&&pjSelectMode) pjExitSelect(); allText(); if(o) document.querySelector('#projects-page .pj-head').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'}); }
    else ({ph:startWithPhoto,bl:pjOptScratch,fi:pjOptImport,qr:pjOptQr,kit:openTracker})[g]();
  }
  function init(){
    page=$('projects-page'); var c=page&&page.querySelector('.pj-container'), g=$('pj-grid'), dz=$('pj-dropzone'); if(!c||!g) return;
    box=document.createElement('div'); box.id='pwl'; c.insertBefore(box,c.firstChild); box.addEventListener('click',go);
    // a file can be dropped anywhere on the page; pictures and charts go through the old drop box
    var t=0; function files(e){ return web()&&e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],'Files')>=0; }
    page.addEventListener('dragover',function(e){ if(!files(e)) return; e.preventDefault(); box.classList.add('over'); clearTimeout(t); t=setTimeout(function(){ box.classList.remove('over'); },250); });
    page.addEventListener('drop',function(e){ if(!files(e)||e.target===dz) return; e.preventDefault(); box.classList.remove('over'); var f=e.dataTransfer.files[0]; if(!f) return;
      if(/\.(ptly|patternly)$/i.test(f.name)) pjImportPtlyFile(f); else if(dz) dz.dispatchEvent(new DragEvent('drop',{dataTransfer:e.dataTransfer,cancelable:true})); });
    var rp=window.renderProjectsPage; window.renderProjectsPage=function(){ var r=rp.apply(this,arguments); try{ render(); }catch(e){ console.warn('[pwl]',e); } return r; };
    new MutationObserver(function(m){ if(m.some(function(x){ return [].some.call(x.addedNodes,function(n){ return n.classList&&n.classList.contains('pj-cloud'); }); })) render(); }).observe(g,{childList:true});
    new MutationObserver(function(){ var v=web(); if(v!==document.body.classList.contains('pwl-on')) render(); }).observe(document.body,{attributes:true,attributeFilter:['class']});
    if(window.ResizeObserver) new ResizeObserver(fill).observe(box);
    if(typeof window.plApplyLang==='function'){ var al=window.plApplyLang; window.plApplyLang=function(){ var r=al.apply(this,arguments); try{ render(); }catch(e){} return r; }; }
    render();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
