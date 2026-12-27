// Steuerung der Werkstatt. Kennt kein Fach und kein Beispiel. Alles Inhaltliche steht in inhalt.js.
const el=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const texCode=t=>t.replace(/≈/g,'\\approx ').replace(/\*/g,'\\cdot ').replace(/−/g,'-').replace(/(\d),(\d)/g,'$1{,}$2').replace(/ ?%/g,'\\,\\%');
const tex=h=>String(h).replace(/\$([^$]+)\$/g,(m,f)=>katex.renderToString(texCode(f),{throwOnError:false,output:'html'})).replace(/(\d) ([%€])/g,'$1&nbsp;$2');

const wahl={fach:'mathe',kontext:'spiel',hilfe:'wenig',zeit:'45'};
let station=0,schueler,ki='claude';
const neuerSchueler=()=>({tipp:'',zahl:'',stufe:0,meldung:'',gut:false,text:''});
schueler=neuerSchueler();

const beispiel=()=>BEISPIELE[wahl.kontext];
const phasen=()=>wahl.zeit==='90'?[...STUNDE,...DOPPEL]:STUNDE;
const fachname=()=>wahl.fach==='mathe'?'Mathematik':'Wirtschaft';

function zeigeRegler(){
 el('regler').innerHTML=REGLER.map(r=>{
  const w=r.wahl||KONTEXTE[wahl.fach];
  return '<fieldset><legend>'+r.name+'</legend><div class="paar">'+w.map(([v,t])=>'<label><input type="radio" name="'+r.id+'" value="'+v+'"'+(wahl[r.id]===v?' checked':'')+'><span>'+t+'</span></label>').join('')+'</div></fieldset>'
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
 el('tAufgabe').innerHTML='<p class="probe">Kostprobe zum Ausprobieren</p><p>'+x.szene+'</p><div class="spalten eng"><div class="behauptung"><b class="kk">'+k.kopf+'</b><p class="ziel">'+k.ziel+'</p><div class="werte">'+k.werte.map(([a,b])=>'<div><small>'+a+'</small><b>'+tex(b)+'</b></div>').join('')+'</div><p class="urteil">'+k.urteil+'</p></div>'
  +'<table><tr><th>'+tex(x.tabelle[0])+'</th><th>'+tex(x.tabelle[1])+'</th></tr>'+x.tabelle[2].map(z=>'<tr>'+z.map(c=>'<td>'+tex(/^[\d,]+$/.test(c)?'$'+c+'$':c)+'</td>').join('')+'</tr>').join('')+'</table></div>'
  +'<fieldset class="abstimmung"><legend>Stimmt das? Was vermutest du?</legend>'+['Ja','Nein','Weiß nicht'].map(t=>'<label><input type="radio" name="tipp" value="'+t+'"'+(schueler.tipp===t?' checked':'')+'><span>'+t+'</span></label>').join('')+'</fieldset>'
}
function zeigeHilfe(){
 const x=beispiel(),viel=wahl.hilfe==='viel',max=viel?3:1,st=Math.min(schueler.stufe,max);
 el('tHilfe').innerHTML='<label class="frage" for="zahl">'+x.frage+'</label><div class="rechnen"><input id="zahl" inputmode="decimal" autocomplete="off" value="'+esc(schueler.zahl)+'"><b>'+x.einheit+'</b><button class="haupt" id="pruefen">Prüfen</button>'
  +(st<max?'<button class="neben" id="mehrHilfe">💡 '+(viel?'Hilfe '+(st+1)+' von 3':'Denkanstoß')+'</button>':'')+'</div>'
  +'<div role="status">'+(schueler.meldung?'<p class="meldung '+(schueler.gut?'gut':'')+'">'+tex(schueler.meldung)+'</p>':'')+'</div>'
  +x.stufen.slice(0,st).map(s=>'<p class="stufe">💡 '+tex(s)+'</p>').join('')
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
function prompt(){
 const x=beispiel(),p=phasen(),v=id=>el(id).value.trim(),wunsch=v('fWunsch'),fremd=anderesFach();
 // Das Beispiel der Vorschau passt nur zum Thema der Vorschau.
 const eigen=fremd||(v('fThema')&&v('fThema')!==x.thema),welt=KONTEXTE[wahl.fach].find(([k])=>k===wahl.kontext)[1];
 return ['Baue mit mir eine Unterrichtsstunde zum selbstorganisierten Lernen als Web-App.','',
  'Fach: '+(fremd?v('fFach'):fachname()),
  'Thema: '+(v('fThema')||(fremd?'Frage mich danach.':x.thema)),
  'Lerngruppe: '+(v('fGruppe')||'Frage mich danach.'),
  'Zeit: '+(wahl.zeit==='90'?'Doppelstunde, 90 Minuten':'Einzelstunde, 45 Minuten'),
  'Einstieg: Die Schüler prüfen eine Behauptung aus ihrem Alltag. '+(eigen?'Schlage mir drei Behauptungen vor, die zu Fach und Thema passen. Eine davon kommt aus der Lebenswelt „'+welt+'“.':'Mein Beispiel dafür ist '+x.einstieg+'.')+' Der Aufgabentext verrät nicht, ob sie stimmt.',
  'Hilfe: '+(wahl.hilfe==='viel'?'Drei Stufen je Aufgabe, dazu Worterklärungen und ein Satzanfang für freie Texte. Die letzte Stufe zeigt einen ähnlichen Fall, nicht die Lösung.':'Ein kurzer Denkanstoß je Aufgabe.'),
  ...(wunsch?['Mein Wunsch: '+wunsch]:[]),'',
  'Ablauf:',...p.map((q,i)=>(i+1)+'. '+q.name+', '+q.min+' Minuten. '+q.text),'',
  'So arbeitet die App:',
  '- Eine einzige HTML-Datei. Sie läuft ohne Internet am Handy und am Computer.',
  '- Eine Landkarte zeigt alle Stationen.',
  '- Nach einem typischen Fehler kommt ein Hinweis zu genau diesem Fehler.',
  '- Freie Texte bewertet die App nicht. Darüber sprechen die Schüler miteinander.',
  '- Einträge bleiben im Browser. Keine Anmeldung und keine Namen.','',
  'So arbeitest du mit mir:',
  '1. Stelle mir zuerst höchstens drei Fragen.',
  '2. Zeige mir den Ablauf mit allen Aufgaben und Lösungen. Baue erst nach meinem Ja.',
  '3. Löse jede Aufgabe selbst nach und teste die App am Handy und am Computer.',
  '4. '+KI[ki].schluss,
  '5. Nenne mir am Ende, was du nicht geprüft hast.'].join('\n')
}
function zeigeAuftrag(){el('fFach').placeholder=fachname();el('fThema').placeholder=anderesFach()?'zum Beispiel das Thema deiner nächsten Stunde':beispiel().thema;el('prompt').textContent=prompt();el('kopiert').textContent=''}

// Mitnehmen: Die Schritte richten sich nach der gewählten KI.
function zeigeSchritte(){
 const k=KI[ki],a=KI[ki==='claude'?'chatgpt':'claude'];
 for(const id of ['oeffnen','oeffnenHinweis','einfuegenHinweis','teilen','teilenHinweis','kosten'])el(id).innerHTML=k[id];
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
const TEILE={fach:['tKarte','tAufgabe','tHilfe','tText'],kontext:['tAufgabe','tHilfe','tText'],hilfe:['tHilfe','tText'],zeit:['tKarte']};
function stelle(id,wert){
 if(wahl[id]===wert)return;
 wahl[id]=wert;
 if(id==='fach')wahl.kontext=KONTEXTE[wert][0][0];
 if(id==='fach'||id==='kontext')schueler=neuerSchueler();
 if(id==='hilfe')schueler.stufe=0;
 if(id==='zeit')station=wert==='90'?STUNDE.length:0;
 if(id==='fach')zeigeRegler();
 zeige();zeigeSatz(SAETZE[id][wert]);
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
 scrollTo({top:scrollY+r.top-rand,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}

document.addEventListener('change',e=>{
 const t=e.target;
 if(REGLER.some(r=>r.id===t.name))stelle(t.name,t.value);
 else if(t.name==='tipp')schueler.tipp=t.value;
 else if(t.name==='ki')waehleKi(t.value);
 else if(t.closest('#liste'))zeigeListe()
});
document.addEventListener('input',e=>{
 if(e.target.id==='zahl')schueler.zahl=e.target.value;
 else if(e.target.id==='antwort')schueler.text=e.target.value;
 else if(/^f(Fach|Thema|Gruppe|Wunsch)$/.test(e.target.id))zeigeAuftrag()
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
zeigeRegler();zeigeSatz('');zeige();zeigeSchritte();zeigeListe();
el('wunsch').textContent='„'+WUNSCH+'“';
el('wuensche').innerHTML=WUENSCHE.map((w,i)=>'<li><span>'+esc(w)+'</span><button class="neben" data-wunsch="'+i+'" aria-label="Satz '+(i+1)+' kopieren">Kopieren</button></li>').join('');
