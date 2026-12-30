(function(){
  var b=document.querySelector('.burger'),m=document.querySelector('.mnav');
  if(b&&m){b.addEventListener('click',function(){var o=m.hasAttribute('hidden');m[o?'removeAttribute':'setAttribute']('hidden','');b.setAttribute('aria-expanded',o)})}
  // Themen-Menü: Maus = Hover (CSS), Klick/Tastatur = auf/zu, Esc oder Klick daneben schließt
  [].forEach.call(document.querySelectorAll('.nav-group'),function(g){var p=g.querySelector('.nav-parent');
    function zu(){g.classList.remove('open');p.setAttribute('aria-expanded','false')}
    p.addEventListener('click',function(){var o=!g.classList.contains('open');g.classList.toggle('open',o);p.setAttribute('aria-expanded',o)});
    document.addEventListener('click',function(ev){if(!g.contains(ev.target))zu()});
    g.addEventListener('keydown',function(ev){if(ev.key==='Escape'){zu();p.focus()}})});
  // Senden an Apps Script: text/plain statt application/json, damit der Browser keine CORS-Vorabfrage schickt (Apps Script beantwortet sie nicht).
  function senden(ep,d){return fetch(ep,{method:'POST',body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){try{var j=JSON.parse(t);if(j&&j.ok===false)throw 0}catch(x){if(x===0)throw 0}})}
  var mailRe=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Guide-Formulare
  [].forEach.call(document.querySelectorAll('.gform'),function(g){
    var err=g.querySelector('.err'),btn=g.querySelector('button[type=submit]');
    g.addEventListener('submit',function(ev){ev.preventDefault();if(btn.disabled)return;var el=g.elements,msg='';
      var wahl=[].filter.call(g.querySelectorAll('input[name=guides]'),function(x){return x.checked}).map(function(x){return x.value});
      if(!wahl.length)msg='Bitte wähle mindestens einen Guide aus.';
      else if(!el.name.value.trim())msg='Bitte gib deinen Namen an.';
      else if(!mailRe.test(el.email.value.trim()))msg='Bitte prüfe deine E-Mail-Adresse.';
      else if(el.handy.value.replace(/\D/g,'').length<8)msg='Bitte gib deine Handynummer an.';
      else if(g.getAttribute('data-anruf-pflicht')==='1'&&!el.einwilligung_anruf.checked)msg='Bitte bestätige, dass wir dich kurz anrufen dürfen.';
      if(msg){err.textContent=msg;err.hidden=false;return}
      err.hidden=true;
      function fertig(){[].forEach.call(g.children,function(c){if(!c.classList.contains('done'))c.hidden=true});g.querySelector('.done').hidden=false;g.querySelector('.done').focus&&g.querySelector('.done').setAttribute('tabindex','-1');g.querySelector('.done').focus()}
      if(el.website.value){fertig();return}
      var ep=g.getAttribute('data-endpoint');
      if(!ep){err.textContent='Entwurf: noch kein Empfänger eingerichtet, es wurde nichts gesendet.';err.hidden=false;return}
      var d={art:'guide',guides:wahl.join(','),name:el.name.value.trim(),email:el.email.value.trim(),handy:el.handy.value.trim(),zeit:el.zeit.value||'egal',
        einwilligung_anruf:el.einwilligung_anruf.checked?'ja':'nein',einwilligung_text:el.einwilligung_anruf.checked?g.querySelector('.consent span').textContent:'',
        einwilligung_version:g.getAttribute('data-version'),seite:location.pathname,website:''};
      btn.disabled=true;btn.textContent='Wird gesendet …';
      senden(ep,d).then(fertig).catch(function(){btn.disabled=false;btn.textContent='Guide kostenlos zuschicken →';err.textContent='Das hat leider nicht geklappt. Bitte versuche es gleich noch einmal.';err.hidden=false})});
  });
  // Check (Eintragen in 5 Schritten)
  var f=document.getElementById('check');if(!f)return;
  var steps=[].slice.call(f.querySelectorAll('.q')),i=0,prev=f.querySelector('[data-prev]'),next=f.querySelector('[data-next]'),send=f.querySelector('[data-send]'),err=f.querySelector('.err'),bar=f.querySelector('.progress i');
  function show(){steps.forEach(function(s,k){s.hidden=k!==i});prev.hidden=i===0;next.hidden=i===steps.length-1;send.hidden=i!==steps.length-1;bar.style.width=((i+1)/steps.length*100)+'%';err.hidden=true}
  function ok(){var s=steps[i],msg='';
    if(i<3&&!s.querySelector('input:checked'))msg='Bitte wähle eine Antwort aus.';
    if(i===3&&!s.querySelector('input:checked'))msg='Bitte wähle mindestens ein Thema aus.';
    if(i===4){var v=f.elements.vorname.value.trim(),t=f.elements.telefon.value.trim(),e=f.elements.email.value.trim();
      if(!v||t.replace(/\D/g,'').length<6||!mailRe.test(e))msg='Bitte Vorname, Telefon und gültige E-Mail angeben.';
      else if(!f.elements.einwilligung.checked)msg='Bitte stimme der Kontaktaufnahme zu.'}
    if(msg){err.textContent=msg;err.hidden=false;return false}err.hidden=true;return true}
  next.addEventListener('click',function(){if(ok()){i++;show();window.scrollTo({top:f.offsetTop-80})}});
  prev.addEventListener('click',function(){i--;show()});
  f.querySelectorAll('.q:not([data-step="4"]):not([data-step="5"]) input').forEach(function(r){r.addEventListener('change',function(){setTimeout(function(){if(ok()){i++;show()}},180)})});
  var laeuft=false;
  f.addEventListener('submit',function(ev){ev.preventDefault();if(laeuft||!ok())return;
    var d={art:'check'};new FormData(f).forEach(function(v,k){d[k]=d[k]?d[k]+', '+v:v});delete d.einwilligung;
    d.einwilligung_kontakt='ja';d.einwilligung_text=f.querySelector('.consent span').textContent;d.einwilligung_version=f.getAttribute('data-version');d.seite=location.pathname;
    var ep=f.getAttribute('data-endpoint');
    function fertig(){steps.forEach(function(s){s.hidden=true});f.querySelector('.check-nav').hidden=true;f.querySelector('.progress').hidden=true;f.querySelector('.done').hidden=false}
    if(!ep){err.textContent='Entwurf: noch kein Empfänger eingerichtet, es wurde nichts gesendet.';err.hidden=false;return}
    laeuft=true;send.disabled=true;send.textContent='Wird gesendet …';
    senden(ep,d).then(fertig).catch(function(){laeuft=false;send.disabled=false;send.textContent='Check abschicken';err.textContent='Das hat leider nicht geklappt. Bitte versuche es später noch einmal.';err.hidden=false})});
  show();
})();
(function(){
  var $=function(id){return document.getElementById(id)};
  if(!$("g-netto"))return;
  var YEAR=new Date().getFullYear();
  function eur(n){return Math.round(n).toLocaleString("de-DE")+" €"}
  function num(id){return Number($(id).value)}
  function pct(v){return v.toLocaleString("de-DE",{maximumFractionDigits:2})+" %"}
  function update(){
    var netto=num("g-netto"),quote=num("g-quote")/100,gj=num("g-geb"),ra=num("g-alter"),gr=num("g-gr"),zv=num("g-zv");
    var inf=num("g-inf")/100,abz=num("g-abz")/100,rIn=num("g-rin")/100,rOut=num("g-rout")/100,dyn=num("g-dyn")/100,bis=num("g-bis"),verm=num("g-verm");
    $("o-netto").textContent=eur(netto);$("o-quote").textContent=Math.round(quote*100)+" % ("+eur(netto*quote)+")";
    $("o-geb").textContent=gj;$("o-alter").textContent=ra+" Jahren";$("o-gr").textContent=eur(gr);$("o-zv").textContent=eur(zv);
    $("o-inf").textContent=pct(inf*100);$("o-abz").textContent=Math.round(abz*100)+" %";$("o-rin").textContent=pct(rIn*100);
    $("o-rout").textContent=pct(rOut*100);$("o-dyn").textContent=pct(dyn*100);$("o-bis").textContent=bis+" Jahre";$("o-verm").textContent=eur(verm);
    var jahre=Math.max(1,gj+ra-YEAR),kauf=Math.pow(1+inf,jahre),want=netto*quote;
    var rNom=(gr+zv)*Math.pow(1+dyn,jahre)*(1-abz),gapNom=Math.max(0,want*kauf-rNom),gapReal=gapNom/kauf,rReal=rNom/kauf;
    var n=Math.max(1,bis-ra)*12,rm=Math.pow(1+rOut,1/12)-1,gm=Math.pow(1+inf,1/12)-1;
    var kapital=Math.abs(rm-gm)<1e-9?gapNom*n/(1+rm):gapNom*(1-Math.pow((1+gm)/(1+rm),n))/(rm-gm);
    var vorhanden=verm*Math.pow(1+rIn,jahre),fehlt=Math.max(0,kapital-vorhanden);
    var im=Math.pow(1+rIn,1/12)-1,N=jahre*12,rate=fehlt<=0?0:(im>0?fehlt*im/(Math.pow(1+im,N)-1):fehlt/N);
    $("c-gap").textContent=Math.round(gapReal).toLocaleString("de-DE");
    $("c-year").textContent="Rentenbeginn "+(YEAR+jahre)+", in "+jahre+" Jahren";
    $("c-kap").textContent=eur(kapital);$("c-rate").textContent=eur(rate);
    var max=Math.max(want,rReal,1);
    $("b-want").style.width=(want/max*100)+"%";$("b-vw").style.width=(Math.min(rReal,want)/max*100)+"%";$("b-gap").style.width=(gapReal/max*100)+"%";
    $("l-want").textContent=eur(want);$("l-vw").textContent=eur(rReal);$("l-gap").textContent=eur(gapReal);
    $("c-note").textContent=gapReal<1?"Nach diesen Annahmen trägt deine Rente deinen Wunsch. Ein Blick lohnt trotzdem: auf Berufsunfähigkeit, Hinterbliebene und Steuern.":"Deine Rente entspricht nach Abzügen heute rund "+eur(rReal)+" im Monat. Den Rest baust du am besten rechtzeitig selbst auf.";
  }
  ["g-netto","g-quote","g-geb","g-alter","g-gr","g-zv","g-inf","g-abz","g-rin","g-rout","g-dyn","g-bis","g-verm"].forEach(function(id){$(id).addEventListener("input",update)});
  update();
})();
/* Bewegung: Kopfzeile, Geldfragen zum Antippen, Ablauf */
(function(){
  var t=document.querySelector('.top');
  if(t){var k=function(){t.classList.toggle('klein',scrollY>60)};addEventListener('scroll',k,{passive:true});k()}
  var g=document.querySelector('.sprech');
  if(g){var cards=[].slice.call(g.children),z=document.createElement('p');z.className='zaehler';z.setAttribute('aria-live','polite');g.after(z);
    var zeig=function(){var n=cards.filter(function(c){return c.getAttribute('aria-pressed')==='true'}).length;
      z.innerHTML=n?(n===1?'Eine davon kennst du.':n+' davon kennst du.')+' <a href="check.html">Lass uns drüber reden →</a>':'Tipp an, was du kennst.'};
    cards.forEach(function(c){c.setAttribute('role','button');c.tabIndex=0;c.setAttribute('aria-pressed','false');
      function um(){c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!=='true');zeig()}
      c.addEventListener('click',um);c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();um()}})});
    zeig()}
  var s=[].slice.call(document.querySelectorAll('.step'));
  if(s.length){var w=function(){s.forEach(function(x,i){if(x.getBoundingClientRect().top<innerHeight*(0.78-(innerWidth>960?i*0.1:0)))x.classList.add('an')})};addEventListener('scroll',w,{passive:true});w()}
})();

/* Mitmach-Bausteine */
(function(){
  var alle=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var eur=function(n){return Math.round(n).toLocaleString('de-DE')+' €'};
  alle('[data-w]').forEach(function(w){
    var art=w.getAttribute('data-w');
    var o=function(n){return w.querySelector('[data-o="'+n+'"]')};
    var v=function(id){return Number(document.getElementById(id).value)};
    var zeigen=function(){alle('input[type=range]',w).forEach(function(r){var a=document.getElementById('o-'+r.id);if(a)a.textContent=Number(r.value).toLocaleString('de-DE',{maximumFractionDigits:2})+a.getAttribute('data-einheit')})};
    var gruppe=function(sel,fn){alle(sel,w).forEach(function(g){alle('button',g).forEach(function(b){b.addEventListener('click',function(){alle('button',g).forEach(function(x){x.setAttribute('aria-pressed',x===b)});fn(b)})})})};
    var rechne=function(){};
    if(art==='avd'){
      var sparen=function(mon,jahre,kinder,r){
        var rm=Math.pow(1+r,1/12)-1,jahr=mon*12,k=0,ich=0,staat=0,verlauf=[];
        for(var j=1;j<=jahre;j++){
          for(var m=0;m<12;m++){k=k*(1+rm)+mon;ich+=mon}
          var z=0;if(jahr>=120){z=Math.min(jahr,360)*0.5+Math.max(0,Math.min(jahr,1800)-360)*0.25;if(j<=18)z+=kinder*Math.min(jahr,300)}
          k+=z;staat+=z;verlauf.push([ich,staat,k])}
        return verlauf};
      rechne=function(){
        /* feste Annahmen, stehen im Kleingedruckten: 7 % Rendite, 0,2 % Kosten */
        var n=v('a-jahre'),e=sparen(v('a-mon'),n,v('a-kind'),0.07-0.002)[n-1];
        o('ich').textContent=eur(e[0]);o('staat').textContent=eur(e[1]);o('summe').textContent=eur(e[2]);
        /* In den Säulen stehen Monatsbeträge: Beitrag und Zulage des ersten Jahres geteilt durch 12 */
        var mon=v('a-mon'),zm=sparen(mon,1,v('a-kind'),0)[0][1]/12,
            txt=function(x){return x.toLocaleString('de-DE',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2})+' €'};
        o('m-ich').textContent=o('m-ich2').textContent=txt(mon);o('h-staat').textContent=zm?'+ '+txt(zm)+' Zulage':'';
        /* Die grüne Säule hat bewusst eine feste Höhe (gut lesbar), sie zeigt nicht das Verhältnis */
        o('h-staat').style.height=zm?'74px':'0px'};
      /* Ein Auftritt: Säulen wachsen, dann fällt die Zulage obendrauf, sobald die Grafik zu sehen ist */
      if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        var z=w.querySelector('.zwei');z.classList.add('wartet');
        var io2=new IntersectionObserver(function(x){if(x[0].isIntersecting){z.classList.remove('wartet');io2.disconnect()}},{threshold:0.5});io2.observe(z)}
    }
    if(art==='einkommen'){
      var teiler=12;gruppe('.umschalt',function(b){var neu=Number(b.getAttribute('data-zeit')),f=document.getElementById('e-brutto');if(neu!==teiler){f.value=Math.round(f.value*teiler/neu);teiler=neu}rechne()});
      rechne=function(){var jahr=Math.max(0,v('e-brutto'))*teiler,n=67-v('e-alter');o('summe').textContent=eur(jahr*n);o('satz').textContent='Das sind '+n+' Jahre mit je '+eur(jahr)+' brutto.'};
    }
    if(art==='kasse'){
      rechne=function(){var br=Math.min(v('k-brutto'),6375),a=v('k-alt'),b=v('k-neu'),d=br*12*(a-b)/100/2;
        o('summe').textContent=eur(Math.abs(d));o('satz').textContent=d>0?'weniger bei der günstigeren Kasse, etwa '+eur(d/12)+' im Monat.':d<0?'mehr: Die Vergleichskasse wäre teurer.':'Kein Unterschied beim Zusatzbeitrag.';
        o('b-alt').style.width=a/4.4*100+'%';o('b-neu').style.width=b/4.4*100+'%'};
    }
    if(art==='zahn'){
      var proz=60;gruppe('.umschalt',function(b){proz=Number(b.getAttribute('data-proz'));rechne()});
      rechne=function(){var r=v('z-rech'),g=Math.min(v('z-regel'),r),k=g*proz/100;o('summe').textContent=eur(r-k);o('satz').textContent='Die Kasse zahlt '+eur(k)+' ('+proz+' % der einfachsten Versorgung).';o('b-kasse').style.width=k/r*100+'%';o('b-du').style.width=(1-k/r)*100+'%'};
    }
    if(art==='brille'){
      rechne=function(){o('satz').textContent=v('b-dpt')>6?'Ab hier zahlt die Kasse in der Regel bei den Gläsern mit. Das Gestell bleibt bei dir.':'Die Brille zahlst du in diesem Bereich in der Regel komplett selbst.'};
    }
    if(art==='bkv'){
      var wahl=function(){var x=alle('.chips button[aria-pressed=true]',w).map(function(b){return b.textContent});o('wahl').textContent=x.length?'Dir wichtig: '+x.join(', ')+'. Genau danach lohnt es sich zu fragen.':''};
      alle('.chips button',w).forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');wahl()})});
      rechne=function(){var b=v('v-bei');o('summe').textContent=eur(b*12);o('satz').textContent=b<=50?'Steuer- und sozialabgabenfrei.':'Über der Grenze: Jetzt ist der ganze Betrag steuerpflichtig.'};
    }
    if(art==='teilzeit'){
      rechne=function(){var voll=v('t-voll'),p=v('t-proz')/100,n=v('t-jahre'),rv=voll*12/51944*n*42.52,d=rv*(1-p);
        o('summe').textContent=eur(d);o('satz').textContent=p<1?'Und zwar jeden Monat, solange du Rente bekommst.':'Bei voller Stelle fehlt nichts.';
        o('b-voll').style.width='100%';o('b-teil').style.width=p*100+'%'};
    }
    if(art==='wege'){
      gruppe(':scope',function(){});
      alle('button',w).forEach(function(b){b.addEventListener('click',function(){alle('button',w).forEach(function(x){x.setAttribute('aria-pressed',x===b)});w.parentNode.querySelector('[data-o=satz]').textContent=b.textContent+': '+b.getAttribute('data-text')})});
    }
    if(art==='wechsel'){gruppe('.umschalt',function(b){alle('[data-blatt]',w).forEach(function(x){x.hidden=x.getAttribute('data-blatt')!==b.getAttribute('data-ziel')})})}
    if(art==='abhaken'){
      var tipps={ja:'Gut. Dann lohnt der Blick, ob Zuschuss und Höhe noch passen.',nein:'Frag in der Personalabteilung, was dein Träger anbietet.','?':'Schau auf deine Gehaltsabrechnung, oder wir schauen zusammen.'};
      gruppe('.umschalt',function(b){var n=alle('button[aria-pressed=true]',w),offen=n.filter(function(x){return x.getAttribute('data-a')!=='ja'}).length;
        o('satz').textContent=n.length<3?tipps[b.getAttribute('data-a')]:offen?offen+' von 3 sind offen. Die gehen wir gern mit dir durch.':'Alle drei vorhanden. Dann prüfen wir, ob sie zu dir passen.'});
    }
    if(art==='sehen'&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      w.classList.add('wartet');var io=new IntersectionObserver(function(x){if(x[0].isIntersecting){w.classList.remove('wartet');io.disconnect()}},{threshold:0.2});io.observe(w)}
    w.addEventListener('input',function(){zeigen();rechne()});
    zeigen();rechne();
  });
})();
