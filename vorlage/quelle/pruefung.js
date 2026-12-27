// Prüft einen gefüllten Inhalt. Läuft in der Seite und über pruefe-inhalt.js in Node.
const TEILARTEN={abstimmung:0,text:0,karten:0,zahl:1,auswahl:1,antippen:1,zuordnen:1};
const pruefbar=q=>(q.teile||[]).some(t=>TEILARTEN[t.art]);
const indikatorenVon=q=>[].concat(q.indikator??[]);
const istAufgabe=q=>pruefbar(q)||(q.teile||[]).some(t=>t.art==='text');
function pruefeInhalt(I,katexDa){
 const fehler=[],hinweise=[],F=(w,t)=>fehler.push(w+': '+t),H=(w,t)=>hinweise.push(w+': '+t);
 const text=(w,v)=>typeof v==='string'&&v.trim()?true:(F(w,'fehlt.'),false),liste=v=>Array.isArray(v)?v:[];
 if(!I||typeof I!=='object')return {fehler:['INHALT fehlt.'],hinweise};
 for(const k of ['kennung','titel','fach','gruppe','fuerDich','denkfehler'])text(k,I[k]);
 if(I.kennung&&!/^[a-z0-9-]+$/.test(I.kennung))F('kennung','Nur kleine Buchstaben, Ziffern und Bindestriche verwenden.');
 if(text('ziel',I.ziel)){
  if(!I.ziel.startsWith('Die Schüler '))F('ziel','Der Satz beginnt mit „Die Schüler …“.');
  if((I.ziel.match(/[.!?](\s|$)/g)||[]).length!==1)F('ziel','Es ist genau ein Satz mit Punkt am Ende.');
 }
 const ind=liste(I.indikatoren),phasen=liste(I.phasen),wege=liste(I.wege),stationen=liste(I.stationen);
 if(ind.length<1||ind.length>4)F('indikatoren','Es sind ein bis vier.');
 ind.forEach((x,i)=>{text('indikatoren '+(i+1)+' text',x?.text);text('indikatoren '+(i+1)+' erkennbar',x?.erkennbar)});
 if(!phasen.length)F('phasen','fehlen.');
 phasen.forEach((p,i)=>{for(const k of ['name','schueler','lehrkraft','material'])text('phasen '+(i+1)+' '+k,p[k]);if(!(p.min>0))F('phasen '+(i+1),'min fehlt.')});
 const summe=phasen.reduce((s,p)=>s+(p.min||0),0);
 if(summe!==I.zeit)F('zeit','Die Phasen ergeben '+summe+' Minuten, angegeben sind '+I.zeit+'.');
 if(!liste(I.zeitnot).length)F('zeitnot','Nenne, was zuerst wegfällt.');
 wege.forEach((w,i)=>{for(const k of ['id','name','fuer'])text('wege '+(i+1)+' '+k,w[k])});
 if(!stationen.length)F('stationen','fehlen.');
 const ids=new Set(),jeInd=ind.map(()=>0),jeWeg={};let denk=0;
 stationen.forEach((s,n)=>{
  const w='Station '+(s.id||n+1);
  if(!/^[a-z0-9-]+$/.test(s.id||''))F(w,'id fehlt oder enthält andere Zeichen als kleine Buchstaben, Ziffern und Bindestriche.');
  if(ids.has(s.id))F(w,'Die id kommt doppelt vor.');ids.add(s.id);
  text(w+' name',s.name);if(!phasen[s.phase])F(w,'phase '+s.phase+' gibt es nicht. Gezählt wird ab 0.');
  if(s.weg&&!wege.some(x=>x.id===s.weg))F(w,'Den Weg '+s.weg+' gibt es nicht.');
  if(!liste(s.schritte).length)F(w,'schritte fehlen.');
  liste(s.schritte).forEach((q,i)=>{
   const v=w+' Schritt '+(i+1);text(v+' titel',q.titel);
   if(!q.text&&!liste(q.teile).length&&!liste(q.material).length)F(v,'ist leer.');
   if(q.denkfehler)denk++;
   if(istAufgabe(q)){
    const zu=indikatorenVon(q);
    if(!zu.length||zu.some(n=>!Number.isInteger(n)||!ind[n-1]))F(v,'indikator fehlt oder zeigt auf keinen Eintrag. Gezählt wird ab 1.');
    else for(const n of new Set(zu)){jeInd[n-1]++;if(s.weg)(jeWeg[s.weg]??=new Set()).add(n)}
    text(v+' loesung',q.loesung);
    if(pruefbar(q)&&!s.check&&!s.abschluss&&!liste(q.hilfe).length)H(v,'hat keine Hilfe.');
   }
   if((s.check||s.abschluss)&&q.hilfe)F(v,'Hier ist keine Hilfe vorgesehen.');
   if(q.hilfe&&(!Array.isArray(q.hilfe)||q.hilfe.length>3))F(v,'hilfe ist eine Liste mit höchstens drei Texten.');
   liste(q.rollen).forEach((r,j)=>{text(v+' Rolle '+(j+1)+' name',r.name);text(v+' Rolle '+(j+1)+' auftrag',r.auftrag)});
   liste(q.material).forEach((m,j)=>{
    const a=v+' Material '+(j+1);
    if(!['text','zitat','karte','tabelle','bild'].includes(m.art))F(a,'Die Art '+m.art+' gibt es nicht.');
    if(m.art==='karte'&&m.stil&&!['dokument','werbung','app'].includes(m.stil))F(a,'Den Stil '+m.stil+' gibt es nicht.');
    if(m.art==='bild'){text(a+' alt',m.alt);if(!m.svg&&!/^data:image\//.test(m.daten||''))F(a,'braucht svg oder daten mit data:image.')}
    if(m.art==='tabelle'&&liste(m.zeilen).some(z=>z.length!==liste(m.kopf).length))F(a,'Eine Zeile hat nicht so viele Zellen wie der Kopf.');
   });
   liste(q.teile).forEach((t,j)=>{
    const a=v+' Teil '+(j+1);
    if(!(t.art in TEILARTEN))return F(a,'Die Art '+t.art+' gibt es nicht.');
    if(t.art!=='karten')text(a+' frage',t.frage);
    if(t.art==='abstimmung'&&liste(t.optionen).length<2)F(a,'braucht mindestens zwei Optionen.');
    if(t.art==='karten'&&!liste(t.karten).length)F(a,'karten fehlen.');
    if(t.art==='zahl'){
     if(typeof t.wert!=='number'||!isFinite(t.wert))F(a,'wert ist keine Zahl.');
     if(!liste(t.fehler).length)H(a,'nennt keine typische falsche Zahl.');
     liste(t.fehler).forEach(([z,h])=>{if(Math.abs(z-t.wert)<=(t.toleranz||0))F(a,'Die falsche Zahl '+z+' gilt als richtig.');text(a+' Hinweis zu '+z,h)});
    }
    if(t.art==='auswahl'||t.art==='antippen'){
     const o=liste(t.art==='auswahl'?t.optionen:t.saetze),r=o.filter(x=>x.richtig).length;
     if(o.length<2)F(a,'braucht mindestens zwei Einträge.');
     if(!r)F(a,'Kein Eintrag ist richtig.');
     if(t.art==='auswahl'&&!t.mehrere&&r>1)F(a,'Mehrere Einträge sind richtig. Setze mehrere:true.');
     if(r===o.length)H(a,'Alle Einträge sind richtig.');
     o.forEach((x,k)=>{text(a+' Eintrag '+(k+1),x.text);if(!x.richtig&&!x.hinweis)H(a+' Eintrag '+(k+1),'hat keinen Hinweis zum Fehler.')});
    }
    if(t.art==='zuordnen'){
     if(liste(t.ziele).length<2)F(a,'braucht mindestens zwei Ziele.');
     if(!liste(t.karten).length)F(a,'karten fehlen.');
     liste(t.karten).forEach((k,m)=>{text(a+' Karte '+(m+1),k.text);if(!liste(t.ziele)[k.ziel])F(a+' Karte '+(m+1),'ziel '+k.ziel+' gibt es nicht. Gezählt wird ab 0.')});
    }
   });
  });
 });
 jeInd.forEach((n,i)=>{if(!n)F('indikatoren '+(i+1),'Keine Aufgabe gehört dazu.')});
 if(!denk)F('denkfehler','Kein Schritt trägt denkfehler:true.');
 const ab=stationen.filter(s=>s.abschluss);
 if(ab.length!==1||!stationen.at(-1)?.abschluss)F('abschluss','Genau die letzte Station trägt abschluss:true.');
 else if(!ab[0].schritte?.some(istAufgabe))F('abschluss','Hier fehlt eine Aufgabe.');
 const alle=new Set(Object.values(jeWeg).flatMap(x=>[...x]));
 wege.forEach(w=>{if(!jeWeg[w.id])F('Weg '+w.id,'hat keine Aufgabe.');else for(const i of alle)if(!jeWeg[w.id].has(i))H('Weg '+w.id,'hat keine Aufgabe zu Indikator '+i+'. Andere Wege haben eine.')});
 if(wege.length&&!stationen.some(s=>s.check))H('wege','Ohne Station mit check:true gibt es keinen Vorschlag für einen Weg.');
 phasen.forEach((p,i)=>{
  const dazu=stationen.filter(s=>s.phase===i);
  if(!dazu.length)H('phasen '+(i+1),'Keine Station gehört dazu.');
  if(dazu.filter(s=>!s.weg).reduce((x,s)=>x+(s.min||0),0)>p.min)F('phasen '+(i+1),'Die Stationen brauchen mehr als '+p.min+' Minuten.');
 });
 if(I.zeit<=45&&ab[0]&&!(ab[0].min<=4))H('abschluss','In einer Einzelstunde dauert er höchstens 4 Minuten. Trage min ein.');
 for(const k of ['haupt','akzent']){const c=I.aussehen?.[k];if(c&&!/^#[0-9a-f]{6}$/i.test(c))F('aussehen '+k,'Schreibe die Farbe wie #16233a.');else if(c&&kontrast(c)<4.5)F('aussehen '+k,'Weiße Schrift ist darauf schlecht lesbar. Nimm eine dunklere Farbe.')}
 // Alle Texte: kein HTML, vollständige Formeln.
 let formeln=0;
 (function lauf(v,w){
  if(typeof v==='string'){
   if(w.endsWith('.svg')||w.endsWith('.daten')){if(/<script|\son\w+=|javascript:/i.test(v))F(w,'Skripte sind im Bild nicht erlaubt.');return}
   if(/<\/?[a-z][^>]*>/i.test(v))F(w,'HTML erscheint als Text. Nutze **fett** und einen Zeilenumbruch mit \\n.');
   if(/[\f\v\x08\t\r]/.test(v))F(w,'Ein Rückstrich ist verloren gegangen. Schreibe in Formeln \\\\frac mit zwei Rückstrichen.');
   const d=v.split('$');if(d.length%2===0)F(w,'Ein Dollarzeichen ohne Partner. Formeln stehen zwischen zwei Dollarzeichen.');
   d.forEach((f,i)=>{if(i%2===0||d.length%2===0)return;formeln++;if(/(^|[^\\a-z])(cdot|frac|sqrt|approx|times|text|leq?|geq?)(?![a-z])/i.test(f))F(w,'In „'+f+'“ fehlt ein Rückstrich. Schreibe zum Beispiel \\\\cdot.');
    if(katexDa)try{katexDa.renderToString(f,{throwOnError:true})}catch(e){F(w,'Die Formel „'+f+'“ hat einen Fehler.')}});
  }else if(v&&typeof v==='object')for(const k in v)lauf(v[k],w+(w?'.':'')+k)
 })(I,'');
 if(formeln&&!katexDa)F('Formeln','Dieser Vorlage fehlt der Formelsatz. Nimm vorlage-formeln.html.');
 if(!formeln&&katexDa)H('Formeln','Der Inhalt hat keine Formeln. vorlage.html ist kleiner.');
 return {fehler,hinweise}
}
// Kontrast zu weißer Schrift nach WCAG.
function kontrast(c){const [r,g,b]=[1,3,5].map(i=>{const x=parseInt(c.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return 1.05/(.2126*r+.7152*g+.0722*b+.05)}
