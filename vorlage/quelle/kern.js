// Steuerung der Vorlage. Kennt kein Fach. Alles Inhaltliche steht oben im Block INHALT.
const $=id=>document.getElementById(id),I=INHALT;
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const formel=f=>window.katex?katex.renderToString(f.replace(/(\d),(\d)/g,'$1{,}$2'),{throwOnError:false,output:'html'}):'<i>'+esc(f)+'</i>';
const satz=t=>String(t??'').split('$').map((x,i)=>i%2?formel(x):esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>').replace(/(\d) (?=[€%])/g,'$1&nbsp;')).join('');
const zahlText=x=>String(x).replace('.',',').replace('-','−');
const knopf=(t,tun,art='',mehr='')=>'<button class="'+art+'" data-tun="'+tun+'" '+mehr+'>'+t+'</button>';
const STATIONEN=I.stationen||[],WEGE=I.wege||[],ZUSATZ=I.zusatz||{};

// ---------- Speicher ----------
// Zwei Kopien: localStorage und IndexedDB. Als Datei geöffnet liefert localStorage beim Neuladen manchmal nichts.
const bauplan=JSON.stringify(STATIONEN.map(s=>[s.id,(s.schritte||[]).map(q=>(q.teile||[]).map(t=>t.art+(t.optionen||t.saetze||t.karten||[]).length))]));
let quer=0;for(const c of bauplan)quer=(quer*31+c.charCodeAt(0))|0;
const SCHLUESSEL='sol.'+I.kennung+'.'+(quer>>>0).toString(36);
const neu=()=>({v:1,t:0,weg:null,a:{},fertig:{},ort:null});
let S=neu(),beruehrt=false,db=null,lokal=true;
const gueltig=r=>r&&r.v===1&&r.a?Object.assign(neu(),r):null;
try{S=gueltig(JSON.parse(localStorage.getItem(SCHLUESSEL)))||S;localStorage.setItem(SCHLUESSEL+'.test','1');localStorage.removeItem(SCHLUESSEL+'.test')}catch{lokal=false}
const dbBereit=new Promise(ok=>{
 try{const q=indexedDB.open('sol',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(db=q.result);q.onerror=q.onblocked=()=>ok(null);setTimeout(()=>ok(db),1500)}catch{ok(null)}
});
// commit schließt sofort ab. Sonst fehlt der letzte Schritt, wenn jemand direkt danach neu lädt.
function schreibDb(){try{const t=db?.transaction('s','readwrite');t?.objectStore('s').put(JSON.stringify(S),SCHLUESSEL);t?.commit?.()}catch{db=null}}
function sichere(){
 beruehrt=true;S.t=Date.now();
 try{localStorage.setItem(SCHLUESSEL,JSON.stringify(S));lokal=true}catch{lokal=false}
 schreibDb();zeigeSpeicher()
}
function zeigeSpeicher(){$('speicher').hidden=lokal||!!db}
dbBereit.then(d=>{
 zeigeSpeicher();if(!d)return;
 try{const q=d.transaction('s').objectStore('s').get(SCHLUESSEL);q.onsuccess=()=>{let r=null;try{r=gueltig(JSON.parse(q.result))}catch{}
  if(beruehrt)schreibDb();else if(r&&r.t>S.t){S=r;zeige()}else if(S.t)schreibDb()}}catch{}
});

// ---------- Zustand ----------
const station=id=>STATIONEN.find(s=>s.id===id);
const schl=(s,i)=>s.id+'.'+i;
const akte=k=>S.a[k]??={w:{},n:0,hilfe:0};
const lies=k=>S.a[k]||{w:{},n:0,hilfe:0};
function erledigt(s,i){
 const q=s.schritte[i],a=lies(schl(s,i));
 if(pruefbar(q)||s.abschluss&&istAufgabe(q))return !!(a.ok||a.zu);
 return (q.teile||[]).every((t,j)=>t.art==='karten'||(a.w[j]??'')!==''||a.w['p'+j])
}
const offen=s=>s.schritte.some((q,i)=>!erledigt(s,i));
const meinWeg=()=>STATIONEN.filter(s=>!s.weg||s.weg===S.weg);
const naechste=()=>meinWeg().find(s=>!S.fertig[s.id]);
const brauchtWeg=()=>{const n=STATIONEN.find(s=>!S.fertig[s.id]&&!(s.weg&&S.weg&&s.weg!==S.weg));return !S.weg&&!!n?.weg};
// Vorschlag nach dem Selbstcheck: Ein Punkt zählt nur, wenn die Antwort stimmt und der Schüler sich nicht unsicher war.
function vorschlag(){
 const c=STATIONEN.find(s=>s.check);if(!c||!WEGE.length||!S.fertig[c.id])return null;
 const punkte=c.schritte.filter((q,i)=>{const a=lies(schl(c,i));return a.ok&&a.sicher>0}).length;
 return WEGE[Math.min(WEGE.length-1,Math.floor(punkte/(c.schritte.length+1)*WEGE.length))]
}

// ---------- Navigation ----------
let sicht='karte',wurzel=document.documentElement;
function geh(id,i=0){S.ort=[id,i];const s=station(id);if(s.weg)S.weg=s.weg;sichere();sicht='station';zeige(true)}
const ohneAnker=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search)};
function zurKarte(){ohneAnker();sicht='karte';zeige(true)}
function weiter(){
 const [id,i]=S.ort,s=station(id),letzte=i>=s.schritte.length-1;
 if(!letzte)return geh(id,i+1);
 S.fertig[id]=true;sichere();
 if(s.check&&WEGE.length){sicht='vorschlag';return zeige(true)}
 zurKarte()
}
function zurueck(){const [id,i]=S.ort;i?geh(id,i-1):zurKarte()}
function zeige(oben){
 const h=location.hash.slice(1);
 document.body.classList.toggle('lk',h==='lehrkraft');
 const seite=h==='lehrkraft'&&ZUSATZ.lehrkraft!==false?lehrkraft:h==='pruefung'?pruefseite:{karte:karte,station:stationsseite,vorschlag:vorschlagsseite,lernblatt:lernblatt}[sicht];
 $('haupt').innerHTML=seite();$('fuss').innerHTML=seite===stationsseite?leiste():'';
 $('bLernblatt').hidden=ZUSATZ.lernblatt===false;$('bWoerter').hidden=!(I.woerter||[]).length;
 $('bKarte').setAttribute('aria-current',seite===karte);$('bLernblatt').setAttribute('aria-current',seite===lernblatt);
 if(seite===karte)maleKarte();
 if(oben){scrollTo(0,0);$('haupt').focus({preventScroll:true})}
}

// ---------- Landkarte ----------
const LAND={
 wald:['#d8ecbb','#c6e0a2',(x,y,g)=>'<path d="M'+x+' '+(y-26*g)+'l'+9*g+' '+20*g+'h'+-18*g+'z" fill="#1f6b5f"/><rect x="'+(x-1.5*g)+'" y="'+(y-6*g)+'" width="'+3*g+'" height="'+6*g+'" fill="#7a4a2a"/>'],
 kueste:['#f7e9c4','#8fd0dc',(x,y,g)=>'<path d="M'+(x-12*g)+' '+(y-6*g)+'h'+24*g+'l'+-5*g+' '+7*g+'h'+-14*g+'z" fill="#8a4b2a"/><path d="M'+x+' '+(y-28*g)+'v'+20*g+'h'+12*g+'z" fill="#fff" stroke="#2c7a90"/>'],
 berge:['#dfe8f2','#cbd8e6',(x,y,g)=>'<path d="M'+(x-20*g)+' '+y+'l'+20*g+' '+-32*g+'l'+20*g+' '+32*g+'z" fill="#6c83a6"/><path d="M'+(x-7*g)+' '+(y-21*g)+'l'+7*g+' '+-11*g+'l'+7*g+' '+11*g+'l'+-5*g+' '+-3*g+'l'+-3*g+' '+4*g+'z" fill="#fff"/>'],
 stadt:['#ece8dd','#dcd6c6',(x,y,g)=>'<rect x="'+(x-9*g)+'" y="'+(y-24*g)+'" width="'+18*g+'" height="'+24*g+'" fill="#b5654a"/><path d="M'+(x-12*g)+' '+(y-24*g)+'l'+12*g+' '+-11*g+'l'+12*g+' '+11*g+'z" fill="#6b3b2c"/><path d="M'+(x-5*g)+' '+(y-19*g)+'h'+4*g+'v'+5*g+'h'+-4*g+'zM'+(x+2*g)+' '+(y-19*g)+'h'+4*g+'v'+5*g+'h'+-4*g+'z" fill="#ffe9a8"/>']
};
function karte(){
 const n=naechste(),wahl=brauchtWeg(),v=vorschlag(),fertig=!n&&!wahl;
 const ziel=S.ort&&!S.fertig[S.ort[0]]?S.ort:n&&[n.id,0],nr=wahl?STATIONEN.find(s=>s.weg).phase:ziel?station(ziel[0]).phase:null;
 return '<div class="start"><div class="land" id="land"></div><section class="blatt"><p class="klein">'+esc(I.fach)+', '+esc(I.gruppe)+'</p><h1>'+esc(I.titel)+'</h1><p>'+satz(I.fuerDich)+'</p>'
  +(fertig?'<p class="gut">Du hast alle Stationen bearbeitet.'+(ZUSATZ.lernblatt===false?'':' Dein Lernblatt zeigt, was du geschrieben hast.')+'</p>':wahl?'<h2>Wähle deinen Weg</h2>'+wegwahl(v):knopf(S.ort?'Weiter mit '+esc(station(ziel[0]).name):'Los geht’s','weiterlernen','haupt'))
  +'<ol class="phasen">'+I.phasen.map((p,i)=>'<li'+(i===nr?' class="jetzt"':'')+'><b>'+esc(p.name)+'</b><span>'+p.min+' min</span></li>').join('')+'</ol></section></div>'
  +'<p class="klein ende">Deine Einträge bleiben in diesem Browser. '+knopf('Alles löschen','loeschen','verweis')+'</p>'
}
const wegwahl=v=>'<div class="wege">'+WEGE.map(w=>knopf('<b>'+esc(w.name)+'</b>'+(v===w?' <em>Vorschlag</em>':'')+'<span>'+satz(w.fuer)+'</span>','weg','weg'+(v===w?' vor':''),'data-w="'+esc(w.id)+'"')).join('')+'</div>';
function maleKarte(){
 const box=$('land'),b=Math.max(280,box.clientWidth),R=112,knoten=[],kanten=[];let front=[],reihe=0,i=0,links=true;
 while(i<STATIONEN.length){
  if(!STATIONEN[i].weg){const k={s:STATIONEN[i],x:(links?.3:.7)*b,y:54+reihe*R,nr:0};links=!links;front.forEach(f=>kanten.push([f,k]));front=[k];knoten.push(k);reihe++;i++;continue}
  const block=[];while(STATIONEN[i]?.weg)block.push(STATIONEN[i++]);
  let tief=0;const enden=[];
  const da=WEGE.filter(w=>block.some(s=>s.weg===w.id));
  da.forEach((w,n)=>{let vor=front;block.filter(s=>s.weg===w.id).forEach((s,t)=>{const k={s,x:(n+.5)*b/da.length,y:54+(reihe+t)*R};vor.forEach(f=>kanten.push([f,k]));vor=[k];knoten.push(k);tief=Math.max(tief,t+1)});enden.push(...vor)});
  front=enden;reihe+=tief
 }
 const h=reihe*R+20,[grund,fleck,deko]=LAND[I.aussehen?.karte]||LAND.wald,v=vorschlag(),dran=brauchtWeg()?null:naechste();
 let bild='<rect width="'+b+'" height="'+h+'" fill="'+grund+'"/>';
 for(let k=0;k<9;k++)bild+='<ellipse cx="'+k*197%b+'" cy="'+(k*131+30)%h+'" rx="'+(60+k%3*30)+'" ry="34" fill="'+fleck+'"/>';
 // Bilder stehen weder auf einem Weg noch auf einer Station noch aufeinander.
 const strasse=kanten.flatMap(([p,q])=>[...Array(25)].map((_,k)=>{const t=k/24,m=t*t*(3-2*t);return [p.x+(q.x-p.x)*m,p.y+(q.y-p.y)*(1.5*t-1.5*t*t+t*t*t)]})),stehen=[];
 for(let k=0;k<b*h/900;k++){
  const x=20+k*149%(b-40),y=38+k*83%(h-44),g=.8+k%4*.16;
  if(knoten.some(n=>Math.abs(n.x-x)<78&&y>n.y-40&&y<n.y+82)||strasse.some(([u,v])=>Math.abs(u-x)<12+18*g&&v>y-36*g-12&&v<y+12)||stehen.some(([u,v])=>Math.abs(u-x)<48&&Math.abs(v-y)<46))continue;
  stehen.push([x,y]);bild+=deko(x,y,g)
 }
 const d=kanten.map(([p,q])=>'M'+p.x+' '+p.y+'C'+p.x+' '+(p.y+q.y)/2+' '+q.x+' '+(p.y+q.y)/2+' '+q.x+' '+q.y).join('');
 let nr=0;
 box.style.height=h+'px';
 box.innerHTML='<svg viewBox="0 0 '+b+' '+h+'" aria-hidden="true">'+bild+'<path d="'+d+'" class="rand"/><path d="'+d+'" class="pfad"/></svg>'
  +STATIONEN.map(s=>{
   const k=knoten.find(x=>x.s===s),f=S.fertig[s.id],o=f&&offen(s),fremd=s.weg&&S.weg&&s.weg!==S.weg,z=s.weg?esc(s.weg):++nr;
   const lage=f?(o?'noch offen':'bearbeitet'):s===dran?'als Nächstes':'';
   return '<button class="pin'+(f&&!o?' fertig':'')+(s===dran?' dran':'')+(fremd?' fremd':'')+(v&&s.weg===v.id&&!S.weg?' vor':'')+'" style="left:'+k.x+'px;top:'+k.y+'px" data-tun="station" data-s="'+esc(s.id)+'"><i>'+(f?(o?'↺':'✓'):z)+'</i><span>'+esc(s.name)+(lage?'<small>'+lage+'</small>':'')+'</span></button>'
  }).join('')
}
function vorschlagsseite(){
 const c=STATIONEN.find(s=>s.check),v=vorschlag();
 return '<section class="blatt schmal"><h1>Dein Vorschlag</h1><ul class="ergebnis">'+c.schritte.map((q,i)=>{const a=lies(schl(c,i));return '<li><b>'+satz(q.titel)+'</b> '+(a.ok?'richtig':a.zu?'noch nicht richtig':'nicht bearbeitet')+(a.sicher!=null?', '+SICHER[a.sicher].toLowerCase():'')+'</li>'}).join('')+'</ul><p>Du entscheidest selbst. Alle Wege führen zum selben Ziel.</p>'+wegwahl(v)+'</section>'
}

// ---------- Station ----------
const SICHER=['Unsicher','Etwas sicher','Sicher'];
function stationsseite(){
 const [id,i]=S.ort||[],s=station(id);if(!s?.schritte[i]){S.ort=null;sicht='karte';setTimeout(zeige);return ''}
 const q=s.schritte[i],a=lies(schl(s,i)),p=I.phasen[s.phase],zu=a.ok||a.zu,links=(q.material||[]).length>0;
 const punkte=s.schritte.length>1?'<nav class="punkte" aria-label="Schritte">'+s.schritte.map((x,j)=>knopf(j+1,'schritt',(j===i?'jetzt ':'')+(erledigt(s,j)?'fertig':''),'data-i="'+j+'" aria-label="Schritt '+(j+1)+(erledigt(s,j)?', bearbeitet':'')+'"'+(j===i?' aria-current="step"':''))).join('')+'</nav>':'';
 const kopf='<h1>'+satz(q.titel)+'</h1>'+(q.text?'<p class="auftrag">'+satz(q.text)+'</p>':''),nurLesen=links&&!(q.teile||[]).length&&!q.rollen;
 let r=links?'':kopf;
 if(q.rollen)r+='<fieldset class="wahl"><legend>Deine Rolle</legend>'+q.rollen.map((x,j)=>'<label><input type="radio" name="rolle" data-feld="rolle" value="'+j+'"'+(a.w.rolle===j?' checked':'')+'><span>'+esc(x.name)+'</span></label>').join('')+'</fieldset><p class="rolle" id="rolle">'+(q.rollen[a.w.rolle]?satz(q.rollen[a.w.rolle].auftrag):'')+'</p>';
 if(s.check)r+='<fieldset class="wahl"><legend>Wie sicher bist du vor dieser Aufgabe?</legend>'+SICHER.map((t,j)=>'<label><input type="radio" name="sicher" data-feld="sicher" value="'+j+'"'+(a.sicher===j?' checked':'')+(zu?' disabled':'')+'><span>'+t+'</span></label>').join('')+'</fieldset>';
 r+=(q.teile||[]).map((t,j)=>teil(t,j,a,zu,s)).join('');
 r+='<div id="meldung" role="status">'+(a.m?'<p class="'+(a.ok?'gut':'tipp')+'">'+satz(a.m)+'</p>':'')+'</div>';
 if(q.loesung&&(zu||a.vergleich))r+='<div class="gut"><b>'+(pruefbar(q)?'Lösung':'So könnte es klingen')+'</b><br>'+satz(q.loesung)+'</div>';
 if(q.hilfe&&!s.check&&!s.abschluss)r+=q.hilfe.slice(0,a.hilfe).map((h,j)=>'<p class="hilfe"><b>'+['Denkanstoß','Erster Schritt','Ähnlicher Fall'][j]+'</b><br>'+satz(h)+'</p>').join('');
 return '<div class="kopfzeile"><div><b>'+esc(s.name)+'</b><small>'+esc(p.name)+', '+p.min+' min</small></div>'+punkte+'</div>'+(links?'<div class="ansage'+(nurLesen?' schmal':'')+'">'+kopf+'</div>':'')+'<div class="buch'+(links&&!nurLesen?' zwei':'')+'">'+(links?'<section class="blatt material">'+q.material.map(material).join('')+'</section>':'')+(nurLesen?'':'<section class="blatt">'+r+'</section>')+'</div>'
}
function material(m){
 if(m.art==='zitat')return '<blockquote>'+(m.wer?'<b>'+esc(m.wer)+'</b>':'')+satz(m.text)+'</blockquote>';
 if(m.art==='karte')return '<div class="karte '+(m.stil||'dokument')+'"><b>'+satz(m.kopf)+'</b><p>'+satz(m.text)+'</p>'+(m.werte?'<div class="werte">'+m.werte.map(([a,b])=>'<div><small>'+satz(a)+'</small>'+satz(b)+'</div>').join('')+'</div>':'')+(m.urteil?'<p class="urteil">'+satz(m.urteil)+'</p>':'')+'</div>';
 if(m.art==='tabelle')return '<div class="roll"><table>'+(m.titel?'<caption>'+satz(m.titel)+'</caption>':'')+'<tr>'+m.kopf.map(z=>'<th>'+satz(z)+'</th>').join('')+'</tr>'+m.zeilen.map(z=>'<tr>'+z.map(c=>'<td>'+satz(c)+'</td>').join('')+'</tr>').join('')+'</table></div>';
 if(m.art==='bild')return '<figure role="img" aria-label="'+esc(m.alt)+'">'+(m.svg||'<img src="'+esc(m.daten)+'" alt="">')+(m.unter?'<figcaption>'+satz(m.unter)+'</figcaption>':'')+'</figure>';
 return m.titel?'<div class="lesetext"><h2>'+satz(m.titel)+'</h2><p>'+satz(m.text)+'</p></div>':'<p class="quelle">'+satz(m.text)+'</p>'
}
function teil(t,j,a,zu,s){
 const w=a.w[j],aus=zu?' disabled':'',falsch=a.bad===j&&!zu?' falsch':'',id='t'+j,kopf='<legend>'+satz(t.frage)+'</legend>',d=' data-j="'+j+'"';
 if(t.art==='zahl')return '<div class="teil'+falsch+'"><label for="'+id+'">'+satz(t.frage)+'</label><div class="zeile"><input id="'+id+'" class="zahl" inputmode="decimal" autocomplete="off" data-feld="zahl"'+d+aus+' value="'+esc(w)+'"><b>'+satz(t.einheit||'')+'</b></div></div>';
 if(t.art==='text')return '<div class="teil"><label for="'+id+'">'+satz(t.frage)+'</label>'+(t.anfang?'<p class="klein">Satzanfang: „'+satz(t.anfang)+'“</p>':'')+'<textarea id="'+id+'" rows="'+(t.zeilen||3)+'" maxlength="3000" data-feld="text"'+d+(s.abschluss?aus:'')+'>'+esc(w)+'</textarea><label class="papier"><input type="checkbox" data-feld="papier"'+d+(a.w['p'+j]?' checked':'')+(s.abschluss?aus:'')+'> Steht auf meinem Papier</label></div>';
 if(t.art==='karten'){const k=(w?.i||0)%t.karten.length;return '<div class="teil quiz"><p class="klein">Karte '+(k+1)+' von '+t.karten.length+(t.frage?'. '+satz(t.frage):'')+'</p><p class="quizkarte">'+satz(t.karten[k][0])+'</p>'+(w?.auf?'<p class="gut">'+satz(t.karten[k][1])+'</p>'+knopf('Nächste Karte','quizweiter','neben',d):knopf('Antwort zeigen','quizauf','neben',d))+'</div>'}
 if(t.art==='zuordnen')return '<div class="teil'+falsch+'"><p class="frage">'+satz(t.frage)+'</p>'+t.karten.map((k,m)=>'<fieldset class="wahl karteziel"><legend>'+satz(k.text)+'</legend>'+t.ziele.map((z,n)=>'<label><input type="radio" name="'+id+'_'+m+'" data-feld="ziel"'+d+' data-m="'+m+'" value="'+n+'"'+(w?.[m]===n?' checked':'')+aus+'><span>'+satz(z)+'</span></label>').join('')+'</fieldset>').join('')+'</div>';
 const abst=t.art==='abstimmung',tippen=t.art==='antippen',mehr=t.mehrere||tippen,liste=(tippen?t.saetze:t.optionen).map(o=>typeof o==='string'?{text:o}:o);
 return '<fieldset class="teil '+(abst?'wahl':tippen?'saetze':'optionen')+falsch+'">'+kopf+(tippen?'<p class="klein">Tippe auf die passenden Sätze.</p>':t.mehrere?'<p class="klein">Mehrere Antworten sind möglich.</p>':'')+liste.map((o,m)=>'<label><input type="'+(mehr?'checkbox':'radio')+'" name="'+id+'" data-feld="'+(mehr?'mehrere':'eine')+'"'+d+' value="'+m+'"'+((mehr?(w||[]).includes(m):w===m)?' checked':'')+(abst?'':aus)+'><span>'+satz(o.text)+'</span></label>').join(' ')+'</fieldset>'
}
function leiste(){
 const [id,i]=S.ort,s=station(id),q=s.schritte[i],a=lies(schl(s,i)),zu=a.ok||a.zu,letzte=i===s.schritte.length-1;
 const muss=pruefbar(q)||s.abschluss&&istAufgabe(q),nurText=!muss&&istAufgabe(q);
 const w=letzte?'Fertig':'Weiter';
 return '<div>'+knopf('Karte','karte')+(i?knopf('Zurück','zurueck'):'')
  +(q.hilfe&&!s.check&&!s.abschluss&&!zu&&a.hilfe<q.hilfe.length?knopf('Hilfe '+(a.hilfe+1)+' von '+q.hilfe.length,'hilfe','neben'):'')
  +(nurText&&q.loesung&&!a.vergleich?knopf('Vergleichen','vergleichen','neben'):'')
  +(muss&&!zu&&a.n>=3?knopf('Lösung zeigen','aufgeben','neben'):'')
  +(muss&&!zu?knopf('Später','weiter')+knopf(s.abschluss?'Abgeben':'Prüfen','pruefen','haupt'):knopf(w,'weiter','haupt'))+'</div>'
}

// ---------- Prüfen ----------
// Liest 3,5 und 3.5 und 1.000 und 3/4. Bei 1.250 sind beide Lesarten möglich.
function zahlen(v){
 v=String(v??'').replace(/[−–]/g,'-').replace(/\s/g,'').replace(/(€|%|[a-zäöü²³°]+)$/i,'');
 const b=v.match(/^(-?\d+)\/(\d+)$/);if(b)return +b[2]?[b[1]/b[2]]:[];
 if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');
 if(!/^-?(\d+(\.\d+)*|\.\d+)$/.test(v))return [];
 const r=[+v].filter(x=>!isNaN(x));if(/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(v))r.push(+v.replace(/\./g,''));return r
}
// Ergebnis: null heißt noch leer, true heißt richtig, sonst der Hinweis.
function urteil(t,w){
 if(t.art==='zahl'){
  if(!String(w??'').trim())return null;
  const x=zahlen(w),tol=(t.toleranz||0)+1e-9;if(!x.length)return 'Trage eine Zahl ein, zum Beispiel 12,5.';
  if(x.some(z=>Math.abs(z-t.wert)<=tol))return true;
  return (t.fehler||[]).find(([f])=>x.some(z=>Math.abs(z-f)<=tol))?.[1]||'Diese Zahl passt noch nicht. Prüfe deine Rechnung.'
 }
 if(t.art==='zuordnen'){
  if(t.karten.some((k,m)=>w?.[m]==null))return null;
  const m=t.karten.findIndex((k,m)=>w[m]!==k.ziel);return m<0||(t.karten[m].hinweis||'Schau noch einmal auf „'+t.karten[m].text+'“.')
 }
 const o=t.art==='antippen'?t.saetze:t.optionen,wahl=Array.isArray(w)?w:w==null?[]:[w];
 if(!wahl.length)return null;
 const f=wahl.find(m=>!o[m].richtig);if(f!=null)return o[f].hinweis||'Das passt noch nicht.';
 return wahl.length===o.filter(x=>x.richtig).length||(t.fehlt||'Bis hierher richtig. Es fehlt noch etwas.')
}
function pruefe(){
 const [id,i]=S.ort,s=station(id),q=s.schritte[i],a=akte(schl(s,i)),melde=t=>{$('meldung').innerHTML='<p class="tipp">'+t+'</p>';$('meldung').scrollIntoView({block:'nearest'})};
 if(s.check&&a.sicher==null)return melde('Schätze dich zuerst ein.');
 const teile=(q.teile||[]).map((t,j)=>TEILARTEN[t.art]?urteil(t,a.w[j]):t.art==='text'&&s.abschluss&&!(a.w[j]||'').trim()&&!a.w['p'+j]?null:true);
 if(teile.includes(null))return melde('Bearbeite zuerst alle Teile.');
 const j=teile.findIndex(x=>x!==true);
 a.n++;a.ok=j<0;a.bad=j<0?undefined:j;
 a.m=a.ok?(pruefbar(q)?'Richtig.':'Abgegeben.'):teile[j];
 if(s.check||s.abschluss)a.zu=true;
 sichere();zeige();$('meldung').scrollIntoView({block:'nearest'});document.querySelector('#fuss .haupt').focus({preventScroll:true})
}

// ---------- Lernblatt ----------
const imRahmen=(()=>{try{return self!==top}catch{return true}})();
// Freie Texte und Tipps zum Kopieren.
function eintraege(){
 return meinWeg().map(s=>({s,z:s.schritte.flatMap((q,i)=>(q.teile||[]).map((t,j)=>{
  const a=lies(schl(s,i));
  if(t.art==='text')return {f:t.frage,w:a.w[j]||(a.w['p'+j]?'Steht auf meinem Papier.':'')};
  if(t.art==='abstimmung')return {f:t.frage,w:t.optionen[a.w[j]]??''};
 }).filter(Boolean))})).filter(x=>x.z.length)
}
// Jede Aufgabe steht mit Auftrag und Material auf dem Blatt. So klappt die Stunde auch ohne Gerät.
const kasten=an=>'<i class="kasten">'+(an?'✕':'')+'</i>';
const linien=n=>'<div class="linien">'+'<i></i>'.repeat(n)+'</div>';
function papierteil(t,j,a,rechnen){
 const w=a.w[j],f='<p class="pfrage">'+satz(t.frage||'')+'</p>',zeile=(an,h)=>'<li>'+kasten(an)+'<span>'+satz(h)+'</span></li>';
 if(t.art==='zahl')return f+(rechnen?'<div class="platz">Rechenweg</div>':'')+'<p class="pzahl"><span>'+esc(w??'')+'</span> '+satz(t.einheit||'')+'</p>';
 if(t.art==='text')return f+(w?'<p class="wert">'+esc(w)+'</p>':a.w['p'+j]?'<p class="wert">Steht auf meinem Papier.</p>':(t.anfang?'<p class="phinweis">Satzanfang: „'+satz(t.anfang)+'“</p>':'')+linien(Math.max(2,t.zeilen||3)));
 if(t.art==='karten')return (t.frage?f:'')+'<p class="phinweis">Fragt euch gegenseitig.</p>'+t.karten.map(k=>'<p>'+satz(k[0])+'</p>'+linien(1)).join('');
 if(t.art==='abstimmung')return f+'<ul class="kreuze quer">'+t.optionen.map((o,m)=>zeile(w===m,o)).join('')+'</ul>';
 if(t.art==='zuordnen')return f+'<div class="roll"><table class="pwahl"><tr><th></th>'+t.ziele.map(z=>'<th>'+satz(z)+'</th>').join('')+'</tr>'+t.karten.map((k,m)=>'<tr><td>'+satz(k.text)+'</td>'+t.ziele.map((z,n)=>'<td>'+kasten(w?.[m]===n)+'</td>').join('')+'</tr>').join('')+'</table></div>';
 if(t.art==='antippen')return f+'<p class="phinweis">Unterstreiche die passenden Sätze.</p><p class="psaetze">'+t.saetze.map((o,m)=>(w||[]).includes(m)?'<u>'+satz(o.text)+'</u>':satz(o.text)).join(' ')+'</p>';
 return f+(t.mehrere?'<p class="phinweis">Mehrere Antworten sind möglich.</p>':'')+'<ul class="kreuze'+(t.optionen.every(o=>o.text.length<27)?' quer':'')+'">'+t.optionen.map((o,m)=>zeile(t.mehrere?(w||[]).includes(m):w===m,o.text)).join('')+'</ul>'
}
// leer druckt ein unausgefülltes Blatt. Sonst erscheint das eigene Blatt mit allen Einträgen.
function papier(liste,leer){
 const da=new Map(),nr={};let gruppe=null;
 return liste.map(s=>{
  // Vor und nach dem Lernweg beginnt eine neue Seite. Beides passt auf Vorderseite und Rückseite.
  const g=STATIONEN.slice(0,STATIONEN.indexOf(s)).filter(x=>x.weg&&!s.weg).length,neueSeite=leer&&gruppe!==null&&g!==gruppe;gruppe=g;if(neueSeite)da.clear();
  return '<h2'+(neueSeite?' class="seite"':'')+'>'+esc(s.name)+(s.abschluss?' <small>allein und ohne Hilfe</small>':'')+'</h2>'+(s.check?'<div class="check">':'')+s.schritte.map((q,i)=>{
   const a=leer?{w:{}}:lies(schl(s,i)),v=s.weg||'',z=v+(nr[v]=(nr[v]||0)+1),merk=(q.teile||[]).some(t=>t.merk);
   const stoff=(q.material||[]).map(m=>{const k=JSON.stringify(m);if(da.has(k))return {alt:da.get(k)};da.set(k,z);return {neu:material(m)}}),alt=[...new Set(stoff.map(x=>x.alt).filter(Boolean))];
   return '<section class="aufgabe'+(merk?' merk':'')+'"><h3><b>'+z+'</b> '+satz(q.titel)+'</h3>'+(q.text?'<p>'+satz(q.text)+'</p>':'')
    +(alt.length?'<p class="phinweis">Du brauchst dazu das Material aus Aufgabe '+alt.join(' und ')+'.</p>':'')+(stoff.some(x=>x.neu)?'<div class="stoff">'+stoff.map(x=>x.neu||'').join('')+'</div>':'')
    +(q.rollen?'<ul class="kreuze">'+q.rollen.map((r,j)=>'<li>'+kasten(a.w.rolle===j)+'<span><b>'+esc(r.name)+'</b> '+satz(r.auftrag)+'</span></li>').join('')+'</ul>':'')
    +(s.check?'<ul class="kreuze quer"><li>Ich bin</li>'+SICHER.map((x,j)=>'<li>'+kasten(a.sicher===j)+x.toLowerCase()+'</li>').join('')+'</ul>':'')
    +(q.teile||[]).map((t,j)=>papierteil(t,j,a,leer&&!s.check)).join('')+'</section>'
  }).join('')+(s.check?'</div>':'')
 }).join('')
}
const blattkopf=(fuer='')=>'<div class="blattkopf"><h1>'+esc(I.titel)+'</h1><p class="klein">'+esc(I.fach)+', '+esc(I.gruppe)+(fuer?', '+esc(fuer):'')+'</p><p class="name"><span>Name</span><span>Datum</span></p></div>';
const BLAETTER=WEGE.length?['alle',...WEGE.map(w=>w.id)]:['alle'];
function leeresBlatt(welches){
 return (welches==='satz'?BLAETTER:[welches]).map(b=>{
  const w=WEGE.find(x=>x.id===b),worte=w?[]:I.woerter||[];
  return '<section class="blatt schmal papierblatt">'+blattkopf(w?w.name:WEGE.length?'für alle':'')+(w?'<p>'+satz(w.fuer)+'</p>':'')+papier(STATIONEN.filter(s=>w?s.weg===w.id:!s.weg),true)
   +(worte.length?'<dl class="pworte">'+worte.map(([x,y])=>'<div><dt>'+satz(x)+'</dt><dd>'+satz(y)+'</dd></div>').join('')+'</dl>':'')+'</section>'
 }).join('')
}
function lernblatt(){
 return '<section class="blatt schmal papierblatt">'+blattkopf(WEGE.find(w=>w.id===S.weg)?.name)+papier(STATIONEN.filter(s=>!s.weg||s.weg===S.weg),false)
  +'<div class="knoepfe">'+(imRahmen?'<p class="klein">Drucken geht hier nicht. Kopiere deine Texte und füge sie in ein Dokument ein.</p>':knopf('Drucken','drucken','haupt'))+knopf('Texte kopieren','kopieren','neben')+'<span id="kopiert" role="status"></span></div></section>'
}
async function kopiere(){
 const t=I.titel+'\n\n'+eintraege().map(({s,z})=>s.name+'\n'+z.map(x=>x.f+'\n'+(x.w||'(leer)')).join('\n\n')).join('\n\n');
 try{await navigator.clipboard.writeText(t);$('kopiert').textContent='Kopiert.'}
 catch{const f=document.createElement('textarea');f.value=t;f.rows=8;f.setAttribute('aria-label','Deine Texte');$('kopiert').replaceChildren('Markiere den Text und kopiere ihn.',f);f.select()}
}

// ---------- Lehrkraft ----------
const uhr={p:0,rest:null,laeuft:null};
const loesung=t=>t.art==='zahl'?zahlText(t.wert)+(t.einheit?' '+t.einheit:''):t.art==='zuordnen'?t.karten.map(k=>k.text+' → '+t.ziele[k.ziel]).join('\n'):TEILARTEN[t.art]?(t.saetze||t.optionen).filter(o=>o.richtig).map(o=>o.text).join('\n'):'';
function lehrkraft(){
 const auf=STATIONEN.flatMap(s=>s.schritte.filter(istAufgabe).map(q=>({s,q})));
 return '<section class="blatt lehr"><div class="knoepfe"><a class="neben" href="#karte">Zur Schüleransicht</a>'+(imRahmen?'<span class="klein">Zum Drucken die HTML-Datei auf dem eigenen Computer öffnen.</span>':knopf('Plan drucken','drucken','neben')+(BLAETTER.length>1||ZUSATZ.lernblatt===false?'':knopf('Leeres Lernblatt drucken','leerdruck','neben','data-b="alle"')))+'</div>'
  +(imRahmen||BLAETTER.length<2||ZUSATZ.lernblatt===false?'':'<div class="knoepfe papierwahl"><b>Lernblatt auf Papier</b>'+[...BLAETTER.map(b=>[b,WEGE.find(w=>w.id===b)?.name||'Für alle']),['satz','Alles zusammen']].map(([b,n])=>knopf(esc(n),'leerdruck','neben','data-b="'+esc(b)+'"')).join('')+'<p class="klein">„Für alle“ verteilst du zu Beginn. Sein Wegblatt holt sich jeder nach dem Selbstcheck.</p></div>')
  +'<h1>'+esc(I.titel)+'</h1><p class="klein">'+esc(I.fach)+', '+esc(I.gruppe)+', '+I.zeit+' Minuten. Diese Seite zeigt alle Lösungen.</p>'
  +'<div class="uhr" id="uhr">'+uhrInhalt()+'</div>'
  +'<h2>Ziel</h2><p>'+satz(I.ziel)+'</p><p><b>Typischer Denkfehler</b> '+satz(I.denkfehler)+'</p>'
  +'<h2>Verlaufsplan</h2><div class="roll"><table class="plan"><tr><th>Phase</th><th>Schüler</th><th>Lehrkraft</th><th>Material</th></tr>'+I.phasen.map(p=>'<tr><td><b>'+esc(p.name)+'</b><br>'+p.min+' min</td><td>'+satz(p.schueler)+'</td><td>'+satz(p.lehrkraft)+'</td><td>'+satz(p.material)+'</td></tr>').join('')+'</table></div>'
  +'<h2>Wenn die Zeit knapp wird</h2><ol>'+I.zeitnot.map(z=>'<li>'+satz(z)+'</li>').join('')+'</ol>'
  +'<h2>Aufgaben und Lösungen</h2>'+I.indikatoren.map((x,n)=>'<h3>Indikator '+(n+1)+': '+satz(x.text)+'</h3><p><b>Woran erkennbar</b> '+satz(x.erkennbar)+'</p><div class="roll"><table><tr><th>Station</th><th>Aufgabe</th><th>Lösung</th></tr>'+auf.filter(y=>indikatorenVon(y.q).includes(n+1)).map(({s,q})=>'<tr><td>'+esc(s.name)+'</td><td><b>'+satz(q.titel)+'</b><br>'+(q.teile||[]).map(t=>satz(t.frage)).join('<br>')+'</td><td>'+(q.teile||[]).map(loesung).filter(Boolean).map(satz).join('<br>')+'<p>'+satz(q.loesung)+'</p></td></tr>').join('')+'</table></div>').join('')+'</section>'
}
function uhrInhalt(){
 const p=I.phasen[uhr.p],r=uhr.rest??p.min*60,m=Math.floor(Math.abs(r)/60)+':'+String(Math.abs(r)%60).padStart(2,'0');
 return '<div><small>Phase '+(uhr.p+1)+' von '+I.phasen.length+'</small><b>'+esc(p.name)+'</b><p>'+satz(p.schueler)+'</p></div><strong'+(r<0?' class="drueber"':'')+'>'+(r<0?m+' drüber':m)+'</strong><div class="knoepfe">'+knopf(uhr.laeuft?'Pause':'Start','uhr','haupt')+(uhr.p?knopf('Vorige Phase','phase','neben','data-d="-1"'):'')+(uhr.p<I.phasen.length-1?knopf('Nächste Phase','phase','neben','data-d="1"'):'')+knopf($('uhr')?.classList.contains('gross')?'Verkleinern':'Groß zeigen','gross','neben')+'</div>'
}
function malUhr(tun){const u=$('uhr');if(!u)return;if(tun){u.innerHTML=uhrInhalt();u.querySelector('[data-tun="'+tun+'"]')?.focus({preventScroll:true})}else{const n=document.createElement('div');n.innerHTML=uhrInhalt();u.querySelector('strong').replaceWith(n.querySelector('strong'))}}
function uhrSchalten(){
 const p=I.phasen[uhr.p];uhr.rest??=p.min*60;
 if(uhr.laeuft){clearInterval(uhr.laeuft);uhr.laeuft=null}
 else{const ende=Date.now()+uhr.rest*1000;uhr.laeuft=setInterval(()=>{uhr.rest=Math.round((ende-Date.now())/1000);malUhr()},500)}
}
function pruefseite(){
 const {fehler,hinweise}=pruefeInhalt(I,window.katex),l=x=>'<ul>'+x.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
 return '<section class="blatt schmal"><h1>Prüfung des Inhalts</h1>'+(fehler.length?'<h2>'+fehler.length+' Fehler</h2>'+l(fehler):'<p class="gut">Vollständig. Kein Fehler gefunden.</p>')+(hinweise.length?'<h2>Hinweise</h2>'+l(hinweise):'')+'<p class="klein">Geprüft sind Aufbau und Vollständigkeit. Ob die Lösungen fachlich stimmen, prüfst du selbst.</p><a class="neben" href="#karte">Zur Schüleransicht</a></section>'
}

// ---------- Ereignisse ----------
const TUN={
 karte:zurKarte,zurueck,weiter,pruefen:pruefe,kopieren:kopiere,drucken:()=>print(),
 weiterlernen:()=>{const n=naechste();S.ort&&!S.fertig[S.ort[0]]?geh(...S.ort):n&&geh(n.id)},
 station:b=>{const s=station(b.dataset.s),i=s.schritte.findIndex((q,j)=>!erledigt(s,j));geh(s.id,Math.max(0,i))},
 schritt:b=>geh(S.ort[0],+b.dataset.i),
 weg:b=>{S.weg=b.dataset.w;const s=STATIONEN.find(x=>x.weg===S.weg);geh(s.id)},
 hilfe:()=>{const a=akte(S.ort.join('.'));a.hilfe++;sichere();zeige();const h=[...document.querySelectorAll('.hilfe')].at(-1);h.tabIndex=-1;h.focus()},
 vergleichen:()=>{const a=akte(S.ort.join('.')),q=station(S.ort[0]).schritte[S.ort[1]];if((q.teile||[]).some((t,j)=>t.art==='text'&&!(a.w[j]||'').trim()&&!a.w['p'+j]))$('meldung').innerHTML='<p class="tipp">Schreibe zuerst deine eigene Antwort.</p>';else{a.vergleich=true;sichere();zeige()}},
 aufgeben:()=>{const a=akte(S.ort.join('.'));a.zu=true;a.m='';sichere();zeige()},
 quizauf:b=>{const w=akte(S.ort.join('.')).w,j=b.dataset.j;w[j]={i:w[j]?.i||0,auf:true};sichere();zeige();document.querySelector('[data-tun=quizweiter][data-j="'+j+'"]').focus()},
 quizweiter:b=>{const w=akte(S.ort.join('.')).w,j=b.dataset.j;w[j]={i:w[j].i+1,auf:false};sichere();zeige();document.querySelector('[data-tun=quizauf][data-j="'+j+'"]').focus()},
 lernblatt:()=>{ohneAnker();sicht='lernblatt';zeige(true)},
 woerter:()=>{$('fenster').innerHTML='<h2>Wörter</h2><dl>'+I.woerter.map(([a,b])=>'<dt>'+satz(a)+'</dt><dd>'+satz(b)+'</dd>').join('')+'</dl>'+knopf('Schließen','zu','haupt');$('fenster').showModal()},
 loeschen:()=>{$('fenster').innerHTML='<h2>Alles löschen?</h2><p>Deine Einträge in diesem Browser sind danach weg.</p><div class="knoepfe">'+knopf('Behalten','zu','haupt')+knopf('Löschen','wirklich','neben')+'</div>';$('fenster').showModal()},
 wirklich:()=>{S=neu();sichere();$('fenster').close();zurKarte()},zu:()=>$('fenster').close(),
 uhr:()=>{uhrSchalten();malUhr('uhr')},
 phase:b=>{const lief=uhr.laeuft;if(lief)uhrSchalten();uhr.p+=+b.dataset.d;uhr.rest=null;if(lief)uhrSchalten();malUhr('uhr')},
 gross:()=>{$('uhr').classList.toggle('gross');malUhr('gross')},
 leerdruck:b=>{const alt=$('haupt').innerHTML;$('haupt').innerHTML=leeresBlatt(b.dataset.b);print();$('haupt').innerHTML=alt}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tun]');if(b)TUN[b.dataset.tun](b)});
document.addEventListener('input',e=>{
 const f=e.target.dataset?.feld;if(!f)return;
 const a=akte(S.ort.join('.')),j=e.target.dataset.j,v=e.target.value;
 if(f==='zahl'||f==='text')a.w[j]=v;
 else if(f==='papier')a.w['p'+j]=e.target.checked;
 else if(f==='sicher')a.sicher=+v;
 else if(f==='rolle'){a.w.rolle=+v;$('rolle').innerHTML=satz(station(S.ort[0]).schritte[S.ort[1]].rollen[v].auftrag)}
 else if(f==='eine')a.w[j]=+v;
 else if(f==='ziel')(a.w[j]??={})[e.target.dataset.m]=+v;
 else if(f==='mehrere')a.w[j]=[...document.querySelectorAll('input[name=t'+j+']:checked')].map(x=>+x.value);
 sichere()
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset?.feld==='zahl'){e.preventDefault();if(!e.repeat&&!e.target.disabled)pruefe()}});
addEventListener('hashchange',()=>{if(location.hash==='#karte')sicht='karte';zeige(true)});
let breite=innerWidth;addEventListener('resize',()=>{if(innerWidth!==breite){breite=innerWidth;if($('land'))maleKarte()}});

for(const k of ['haupt','akzent'])if(I.aussehen?.[k])wurzel.style.setProperty('--'+k,I.aussehen[k]);
document.title=I.titel;$('titel').textContent=I.titel;
const befund=pruefeInhalt(I,window.katex);
if(befund.fehler.length){$('befund').hidden=false;$('befund').innerHTML='<b>Der Inhalt ist noch nicht vollständig.</b> '+befund.fehler.length+' Fehler, der erste: '+esc(befund.fehler[0])+' <a href="#pruefung">Alle zeigen</a>'}
zeige();
