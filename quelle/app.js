// Steuerung der Werkstatt. Kennt kein Fach und kein Beispiel. Alles Inhaltliche steht in inhalt.js.
const el=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const texCode=t=>t.replace(/≈/g,'\\approx ').replace(/\*/g,'\\cdot ').replace(/−/g,'-').replace(/(\d),(\d)/g,'$1{,}$2').replace(/ ?%/g,'\\,\\%');
const tex=h=>String(h).replace(/\$([^$]+)\$/g,(m,f)=>katex.renderToString(texCode(f),{throwOnError:false,output:'html'})).replace(/(\d) ([%€])/g,'$1&nbsp;$2');

const wahl={fach:'mathe',bezug:'alltag',hilfe:'wenig',zeit:'45'};
let station=0,schueler,ki='claude',zielweg='ki',schwerpunkt='';
const neuerSchueler=()=>({tipp:'',zahl:'',stufe:0,meldung:'',gut:false,text:''});
schueler=neuerSchueler();

const beispiel=()=>BEISPIELE[AUSWAHL[wahl.fach][wahl.bezug]];
const phasen=()=>wahl.zeit==='90'?[...STUNDE,...DOPPEL]:STUNDE.map(q=>q.allein?{...q,text:q.allein}:q);
const fachname=()=>wahl.fach==='mathe'?'Mathematik':'Wirtschaft';

function zeigeRegler(){
 el('regler').innerHTML=REGLER.map(r=>{
  return '<fieldset><legend>'+r.name+'</legend><div class="paar">'+r.wahl.map(([v,t])=>'<label><input type="radio" name="'+r.id+'" value="'+v+'"'+(wahl[r.id]===v?' checked':'')+'><span>'+t+'</span></label>').join('')+'</div></fieldset>'
 }).join('')
}
function zeigeSatz(s){
 el('satz').innerHTML=s?'<small>So sagst du es der KI</small><q>'+esc(s)+'</q>':'<small>So sagst du es der KI</small><span>Tippe unten etwas an. Hier steht dann dein Satz.</span>'
}

// Landkarte: Weg und Stationen werden für die tatsächliche Breite berechnet.
function zeigeKarte(){
 const p=phasen(),box=el('tKarte'),b=Math.max(260,box.clientWidth-2),proReihe=b<520?2:4,reihen=Math.ceil(p.length/proReihe),h=reihen*92+2;
 const ort=i=>{const r=Math.floor(i/proReihe),s=i%proReihe,dx=b/proReihe;return [(r%2?proReihe-1-s:s)*dx+dx/2,38+r*92]};
 let d='M'+ort(0);
 for(let i=1;i<p.length;i++){
  const [x0,y0]=ort(i-1),[x,y]=ort(i);
  if(y===y0)d+='L'+[x,y];
  else{const aus=(x0>b/2?1:-1)*Math.min(46,b/proReihe/2-8);d+='C'+[x0+aus,y0,x0+aus,y,x,y]}
 }
 const baum=(x,y,s)=>'<path d="M'+x+' '+(y-26*s)+'l'+9*s+' '+20*s+'h'+-18*s+'z" fill="#1f6b5f"/><rect x="'+(x-1.5*s)+'" y="'+(y-6*s)+'" width="'+3*s+'" height="'+6*s+'" fill="#7a4a2a"/>';
 // Bäume stehen nur in den Lücken zwischen den Stationen und auf freien Plätzen der letzten Reihe.
 const dx=b/proReihe;let wald='';
 for(let r=0;r<reihen;r++)for(let s=1;s<proReihe;s++)wald+=baum(s*dx-7,r*92+22,.75)+baum(s*dx+8,r*92+84,.95);
 for(let i=p.length;i<reihen*proReihe;i++){const [x,y]=ort(i);wald+=baum(x-24,y+16,1.3)+baum(x+4,y+34,1.6)+baum(x+30,y+10,1.1)}
 box.innerHTML='<div class="landkarte" style="height:'+h+'px"><svg viewBox="0 0 '+b+' '+h+'" aria-hidden="true">'+wald+'<path d="'+d+'" fill="none" stroke="#6b4a2f" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#fdf0cf" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  +p.map((q,i)=>{const [x,y]=ort(i);return '<button class="station" style="left:'+x+'px;top:'+y+'px" data-station="'+i+'" aria-pressed="'+(i===station)+'"><i>'+(i+1)+'</i><span>'+q.name+'<small>'+q.min+' min</small></span></button>'}).join('')
  +'</div><p class="phase"><b>'+p[station].name+'</b> '+p[station].text+'</p>'
}
function zeigeAufgabe(){
 const x=beispiel(),k=x.karte;
 el('gkopf').textContent=fachname();
 el('tAufgabe').innerHTML='<p class="probe">'+x.probe+'</p><p>'+x.szene+'</p><div class="spalten eng"><div class="behauptung '+k.stil+'"><b class="kk">'+k.kopf+'</b><p class="ziel">'+k.ziel+'</p><div class="werte">'+k.werte.map(([a,b])=>'<div><small>'+a+'</small><b>'+tex(b)+'</b></div>').join('')+'</div><p class="urteil">'+k.urteil+'</p></div>'
  +'<table><tr><th>'+tex(x.tabelle[0])+'</th><th>'+tex(x.tabelle[1])+'</th></tr>'+x.tabelle[2].map(z=>'<tr>'+z.map(c=>'<td>'+tex(/^[\d,]+$/.test(c)?'$'+c+'$':c)+'</td>').join('')+'</tr>').join('')+'</table></div>'
  +'<fieldset class="abstimmung"><legend>Stimmt das? Was vermutest du?</legend>'+['Ja','Nein','Weiß nicht'].map(t=>'<label><input type="radio" name="tipp" value="'+t+'"'+(schueler.tipp===t?' checked':'')+'><span>'+t+'</span></label>').join('')+'</fieldset>'
}
function zeigeHilfe(){
 const x=beispiel(),viel=wahl.hilfe==='viel',max=viel?3:1,st=Math.min(schueler.stufe,max);
 el('tHilfe').innerHTML='<label class="frage" for="zahl">'+x.frage+'</label><div class="rechnen"><input id="zahl" inputmode="decimal" autocomplete="off" value="'+esc(schueler.zahl)+'"><b>'+x.einheit+'</b><button class="haupt" id="pruefen">Prüfen</button>'
  +(st<max?'<button class="neben" id="mehrHilfe">'+(viel?'Hilfe '+(st+1)+' von 3':'Denkanstoß')+'</button>':'')+'</div>'
  +'<div role="status">'+(schueler.meldung?'<p class="meldung '+(schueler.gut?'gut':'')+'">'+tex(schueler.meldung)+'</p>':'')+'</div>'
  +x.stufen.slice(0,st).map(s=>'<p class="stufe">'+tex(s)+'</p>').join('')
  +(viel?'<dl class="woerter">'+x.woerter.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>':'')
}
function zeigeText(){
 const x=beispiel();
 el('tText').innerHTML='<label class="frage" for="antwort">'+x.auftrag+'</label>'+(wahl.hilfe==='viel'?'<p class="anfang">Satzanfang: „'+x.anfang+'“</p>':'')+'<textarea id="antwort" rows="2">'+esc(schueler.text)+'</textarea><p class="klein">Diesen Text besprichst du mit deinem Partner. Die App bewertet ihn nicht.</p>'
}

const lies=s=>/^\s*-?\d+([.,]\d+)?\s*[%€]?\s*$/.test(s)?parseFloat(s.replace(',','.')):NaN;
function pruefe(){
 const x=beispiel(),v=lies(schueler.zahl);
 schueler.gut=false;
 if(isNaN(v))schueler.meldung='Trage eine Zahl ein.';
 else if(Math.abs(v-x.wert)<=x.tol){
  schueler.gut=true;
  schueler.meldung='Richtig. '+x.beleg+(schueler.tipp?' Du hast vorher „'+schueler.tipp+'“ gewählt. Bleibst du dabei?':' Was heißt das für die Behauptung?')
 }else{
  let f=x.fehler.find(([z])=>Math.abs(z-v)<=x.tol);
  if(!f&&x.einheit==='%'&&v>0&&v<1&&Math.abs(v*100-x.wert)<=x.tol)f=[0,'Deine Rechnung passt. Schreibe das Ergebnis in Prozent.'];
  schueler.meldung=f?f[1]:'Das passt noch nicht. Nimm die Hilfe und versuche es noch einmal.'
 }
 zeigeHilfe()
}

// Ein eigenes Fach steht nur im Auftrag. „Mathe“ und „Mathematik“ gelten als dasselbe Fach.
function anderesFach(){const f=el('fFach').value.trim().toLowerCase();return !!f&&f!==fachname().toLowerCase()&&!(wahl.fach==='mathe'&&f==='mathe')}
// Aufzählungszeichen aus einer eingefügten Liste fallen weg.
const zeilen=t=>t.split('\n').map(z=>z.replace(/^\s*(?:[\p{P}\p{S}]|\d+[.)])\s+/u,'').trim()).filter(Boolean);
function zielTeil(ziel,indikatoren){
 const form=['Ziel und Indikatoren:','- Das Ziel ist genau ein Satz mit einem Operator. Er beginnt mit „Die Schüler …“.','- Dazu gehören ein bis vier Indikatoren. Jeder beschreibt etwas, das ich im Unterricht sehen oder hören kann.'];
 if(!ziel&&!indikatoren.length)return [...form,'- Schlage mir beides vor.'];
 return [...form,'- Mein Ziel: '+(ziel||'Schlage mir eines vor, das zu meinen Indikatoren passt.'),
  ...(indikatoren.length?['- Meine Indikatoren:',...indikatoren.map((z,i)=>'  '+(i+1)+'. '+z)]:['- Meine Indikatoren: Schlage mir welche vor, die zu meinem Ziel passen.']),
  '- Prüfe, ob meine Angaben diese Form haben und beobachtbar sind. Schlage mir Änderungen vor. Ändere nichts ohne mein Ja.']
}
// Nennt die Lehrkraft einen eigenen Bereich, passt das Beispiel der Vorschau nicht mehr.
function einstieg(eigen){
 const x=beispiel(),beruf=wahl.bezug==='beruf',genauer=el('fGenauer').value.trim(),punkt=beruf?schwerpunkt:'';
 const bereich=punkt&&genauer?punkt+', genauer: '+genauer:punkt||genauer;
 return ['Bezug: '+(beruf?'Beruf':'Alltag'),
  ...(bereich?[(beruf?'Schwerpunkt: ':'Lebenswelt: ')+bereich]:beruf&&eigen?['Schwerpunkt: Frage mich danach.']:[]),
  'Einstieg: Die Schüler prüfen eine Behauptung aus '+(beruf?'dem Beruf':'ihrem Alltag')+'. '
  +(eigen||bereich?'Schlage mir drei Behauptungen vor, die zu Fach, Thema und '+(beruf?'Schwerpunkt':bereich?'Lebenswelt':'Lerngruppe')+' passen.':'Mein Beispiel dafür ist '+x.einstieg+'.')
  +' Der Aufgabentext verrät nicht, ob sie stimmt.']
}
function prompt(){
 const x=beispiel(),p=phasen(),v=id=>el(id).value.trim(),wunsch=v('fWunsch'),fremd=anderesFach(),eigenesZiel=zielweg==='ich',doppel=wahl.zeit==='90';
 // Das Beispiel der Vorschau passt nur zum Thema der Vorschau.
 const eigen=fremd||(v('fThema')&&v('fThema')!==x.thema),beruf=wahl.bezug==='beruf';
 return ['Baue mit mir eine Unterrichtsstunde zum selbstorganisierten Lernen als Web-App.','',
  'Fach: '+(fremd?v('fFach'):fachname()),
  'Thema: '+(v('fThema')||(fremd?'Frage mich danach.':x.thema)),
  'Lerngruppe: '+(v('fGruppe')||'Frage mich danach.'),
  'Zeit: '+(wahl.zeit==='90'?'Doppelstunde, 90 Minuten':'Einzelstunde, 45 Minuten'),
  ...einstieg(eigen),
  'Hilfe: '+(wahl.hilfe==='viel'?'Drei Stufen je Aufgabe, dazu Worterklärungen und ein Satzanfang für freie Texte. Die letzte Stufe zeigt einen ähnlichen Fall, nicht die Lösung.':'Ein kurzer Denkanstoß je Aufgabe.'),
  'Typischer Denkfehler: '+(v('fFehler')||'Schlage mir einen vor, der zum Thema passt.'),
  ...(wunsch?['Mein Wunsch: '+wunsch]:[]),'',
  ...zielTeil(eigenesZiel?zeilen(v('fZiel')).join(' '):'',eigenesZiel?zeilen(v('fIndikatoren')):[]),'',
  'Ablauf:',...p.map((q,i)=>(i+1)+'. '+q.name+', '+q.min+' Minuten. '+q.text),'',
  'Das gilt für alle Aufgaben:',
  '- Jede Aufgabe gehört zu einem Indikator. Zu jedem Indikator gibt es mindestens eine Aufgabe.',
  ...(beruf?['- Das Ziel kommt aus dem Fach. Der Beruf liefert die Situation. Erkläre Fachwörter aus dem Beruf kurz. Kennzeichne erfundene Werte.']:[]),
  '- Alle Lernwege führen zum selben Ziel. Sie unterscheiden sich in Hilfe und Anspruch.',
  '- Mindestens eine Aufgabe macht den typischen Denkfehler sichtbar. Der Hinweis in der App greift ihn auf.',
  '- Die letzte Aufgabe prüft das Ziel an einem neuen Beispiel. Jeder löst sie allein und ohne Hilfe. '+(doppel?'Sie ist die Gegenprobe.':'Sie gehört in die Sicherung und dauert höchstens 4 Minuten. Der Lernweg wird dafür nicht kürzer.'),'',
  'So nutzt du die Vorlage:',
  ...KI[ki].vorlage.map(z=>'- '+z),
  '- Ändere darin nur den Block INHALT. Landkarte, Prüfen, Hilfen und Speichern sind schon getestet.',
  '- Nach einem typischen Fehler kommt ein Hinweis zu genau diesem Fehler.',
  '- Freie Texte bewertet die App nicht. Darüber sprechen die Schüler miteinander.',
  '- Keine Anmeldung und keine Namen.','',
  'So arbeitest du mit mir:',
  '1. Stelle mir zuerst höchstens drei Fragen.',
  '2. Zeige mir dann den Plan in dieser Reihenfolge:',
  '   a) Ziel, Indikatoren und typischer Denkfehler',
  '   b) Verlaufsplan als Tabelle: Phase mit Zeit, Tun der Schüler, Tun der Lehrkraft, Material',
  '   c) Aufgaben als Tabelle: Indikator, Aufgabe, Lösung, woran ich den Indikator erkenne',
  '   d) Plan für Zeitnot: was zuerst wegfällt. Die letzte Aufgabe bleibt.',
  ...(beruf?['   e) Berufliche Angaben, die ich fachlich prüfen soll. Sag dazu, wo du unsicher bist.']:[]),
  '3. Baue erst nach meinem Ja.',
  '4. Löse jede Aufgabe selbst nach. Öffne die App mit #pruefung und beseitige jeden Fehler. Teste sie am Handy und am Computer.',
  '5. '+KI[ki].schluss,
  '6. Nenne mir am Ende, was du nicht geprüft hast.'].join('\n')
}
function zeigeZielweg(){
 const ich=zielweg==='ich';el('eigenes').hidden=!ich;
 el('zielText').textContent=ich?'Die KI prüft deine Angaben. Sie ändert nichts ohne dein Ja.':'Du bekommst zuerst Ziel, Indikatoren und Verlaufsplan. Gebaut wird nach deinem Ja.'
}
function zeigeBezug(){
 const beruf=wahl.bezug==='beruf';
 document.querySelector('input[name=bezugAuftrag][value='+wahl.bezug+']').checked=true;
 el('schwerpunkte').hidden=!beruf;el('fGenauer').placeholder=BEZUG[wahl.bezug].genauer;el('genauerText').textContent=BEZUG[wahl.bezug].hinweis
}
function zeigeAuftrag(){zeigeBezug();el('fFach').placeholder=fachname();el('fThema').placeholder=anderesFach()?'zum Beispiel das Thema deiner nächsten Stunde':beispiel().thema;el('prompt').textContent=prompt();el('kopiert').textContent=''}

// Mitnehmen: Die Schritte richten sich nach der gewählten KI.
function zeigeSchritte(){
 const k=KI[ki],a=KI[ki==='claude'?'chatgpt':'claude'];
 for(const id of ['oeffnen','oeffnenHinweis','einfuegen','vorlageHinweis','einfuegenHinweis','teilen','teilenHinweis','kosten'])el(id).innerHTML=k[id];
 el('vorlageHinweis').hidden=!k.vorlageHinweis;el('bildDatei').hidden=ki==='claude';
 el('weg').textContent='Du nutzt '+k.name+'.';el('kiWechsel').textContent='Lieber '+a.name+'?';
 const liste=([kopf,zeilen])=>'<b>'+kopf+'</b>'+zeilen.map((z,i)=>'<span'+(i===zeilen.length-1?' class="wahl"':'')+'>'+z+'</span>').join('');
 el('bildOeffnen').innerHTML='<i>'+k.adresse+'</i>'+liste(k.menue);
 el('bildTeilen').innerHTML=liste(k.fenster)+'<em>Copy link</em>';
 el('quellen').innerHTML='Stand '+STAND+'. Quellen: '+k.quellen.map(([n,u])=>'<a href="'+u+'">'+n+'</a>').join(', ')
}
function waehleKi(v){ki=v;document.querySelector('input[name=ki][value='+v+']').checked=true;zeigeSchritte();zeigeAuftrag()}
function zeigeListe(){
 const n=document.querySelectorAll('#liste input:not(:checked)').length;
 el('listeStand').textContent=n?(n===1?'Noch ein Punkt.':'Noch '+n+' Punkte.'):'Alles geprüft. Deine Stunde kann los.';el('liste').classList.toggle('fertig',!n)
}
async function kopiere(text,quelle,meldung,ok){
 try{await navigator.clipboard.writeText(text);el(meldung).textContent=ok}
 catch{const s=getSelection(),r=document.createRange();r.selectNodeContents(quelle);s.removeAllRanges();s.addRange(r);el(meldung).textContent='Der Text ist markiert. Kopiere ihn mit Strg und C.'}
}

function zeige(){zeigeKarte();zeigeAufgabe();zeigeHilfe();zeigeText();zeigeAuftrag()}
const TEILE={fach:['tKarte','tAufgabe','tHilfe','tText'],bezug:['tAufgabe','tHilfe','tText'],hilfe:['tHilfe','tText'],zeit:['tKarte']};
function stelle(id,wert){
 if(wahl[id]===wert)return;
 wahl[id]=wert;
 if(id==='fach'||id==='bezug')schueler=neuerSchueler();
 if(id==='hilfe')schueler.stufe=0;
 if(id==='zeit')station=wert==='90'?STUNDE.length:0;
 zeige();zeigeSatz(id==='bezug'?beispiel().satz:SAETZE[id][wert]);
 const f=document.querySelector('input[name="'+id+'"][value="'+wert+'"]');if(f)f.focus({preventScroll:true});
 const teile=TEILE[id].map(el);
 document.querySelectorAll('.neu').forEach(t=>t.classList.remove('neu'));
 void teile[0].offsetWidth;
 teile.forEach(t=>t.classList.add('neu'));
 // Einen noch laufenden Bildlauf anhalten und erst im übernächsten Bild messen. Sonst geht bei schnellem Tippen der neue verloren.
 scrollTo({top:scrollY,behavior:'instant'});
 requestAnimationFrame(()=>requestAnimationFrame(()=>zeigeStelle(teile[0],id==='zeit'||id==='fach'?50:14)))
}
// Rollt nur, wenn der geänderte Teil nicht ganz zu sehen ist.
function zeigeStelle(teil,rand){
 const r=teil.getBoundingClientRect(),unten=innerWidth<900?document.querySelector('.pult').getBoundingClientRect().top:innerHeight;
 if(r.top>=0&&r.top+Math.min(r.height,unten-80)<=unten)return;
 // Am Handy endet der Bildlauf vor dem Auftrag. Sonst verschwindet die Leiste, die gerade benutzt wird.
 const weit=innerWidth<900?Math.min(r.top-rand,el('ende').getBoundingClientRect().top-innerHeight*.55-12):r.top-rand;
 scrollTo({top:scrollY+weit,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}

document.addEventListener('change',e=>{
 const t=e.target;
 if(REGLER.some(r=>r.id===t.name))stelle(t.name,t.value);
 // Unten beim Auftrag umgestellt: Die Vorschau zieht mit, die Seite bleibt stehen.
 else if(t.name==='bezugAuftrag'){wahl.bezug=t.value;schueler=neuerSchueler();zeigeRegler();zeigeSatz(beispiel().satz);zeige()}
 else if(t.name==='schwerpunkt'){schwerpunkt=t.value;zeigeAuftrag()}
 else if(t.name==='tipp')schueler.tipp=t.value;
 else if(t.name==='ki')waehleKi(t.value);
 else if(t.name==='zielweg'){zielweg=t.value;zeigeZielweg();zeigeAuftrag()}
 else if(t.closest('#liste'))zeigeListe()
});
document.addEventListener('input',e=>{
 if(e.target.id==='zahl')schueler.zahl=e.target.value;
 else if(e.target.id==='antwort')schueler.text=e.target.value;
 else if(/^f(Fach|Thema|Gruppe|Wunsch|Ziel|Indikatoren|Fehler|Genauer)$/.test(e.target.id))zeigeAuftrag()
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='zahl'){pruefe();if(innerWidth>=900)el('zahl').focus()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.station){station=+b.dataset.station;zeigeKarte();document.querySelector('[data-station="'+station+'"]').focus({preventScroll:true})}
 else if(b.id==='pruefen'){pruefe();el('pruefen').focus({preventScroll:true})}
 else if(b.id==='mehrHilfe'){schueler.stufe++;zeigeHilfe();(el('mehrHilfe')||el('zahl')).focus({preventScroll:true})}
 else if(b.dataset.zumfach!==undefined){el('fFach').focus({preventScroll:true});el('auftrag').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 else if(b.id==='kopieren')kopiere(prompt(),el('prompt'),'kopiert','Kopiert. Unten siehst du, wie es mit '+KI[ki].name+' weitergeht.')
 else if(b.id==='kiWechsel')waehleKi(ki==='claude'?'chatgpt':'claude')
 else if(b.dataset.wunsch)kopiere(WUENSCHE[b.dataset.wunsch],b.previousSibling,'wunschKopiert','Kopiert. Schicke den Satz deiner KI.')
});
new IntersectionObserver(e=>document.querySelector('.pult').classList.toggle('weg',e[0].isIntersecting),{rootMargin:'0px 0px -45% 0px'}).observe(el('ende'));
let breite=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==breite){breite=innerWidth;zeigeKarte()}});
el('schwerpunktWahl').innerHTML=[...SCHWERPUNKTE.map(s=>[s,s]),['','Noch offen']].map(([v,t])=>'<label><input type="radio" name="schwerpunkt" value="'+v+'"'+(v?'':' checked')+'><span>'+t+'</span></label>').join('');
zeigeRegler();zeigeSatz('');zeige();zeigeZielweg();zeigeSchritte();zeigeListe();
el('wunsch').textContent='„'+WUNSCH+'“';
el('wuensche').innerHTML=WUENSCHE.map((w,i)=>'<li><span>'+esc(w)+'</span><button class="neben" data-wunsch="'+i+'" aria-label="Satz '+(i+1)+' kopieren">Kopieren</button></li>').join('');
