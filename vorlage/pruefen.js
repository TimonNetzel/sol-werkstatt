// Browserprüfung der Vorlagen. Aufruf: node vorlage/pruefen.js [--bilder]
// Eine gefüllte Vorlage durchspielen: node vorlage/pruefen.js --datei STUNDE.html
// Spielt beide Beispielstunden ganz durch, prüft jeden Fehlerhinweis, das Speichern bei gesperrtem Speicher,
// die Bedienung mit Tastatur, alle Zusätze und ob kaputte Inhalte auffallen.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const D=__dirname,DE=path.join(D,'vorlage.html'),MA=path.join(D,'vorlage-formeln.html'),bilder=process.argv.includes('--bilder'),eigene=process.argv.includes('--datei')?path.resolve(process.argv[process.argv.indexOf('--datei')+1]):null;
let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;console.log('FEHLER',m)}};
const GROESSEN=[['Desktop',{width:1366,height:850}],['Handy',{width:390,height:844}],['klein',{width:340,height:640}]];
// Zahlen der Mathestunde, unabhängig vom Inhalt gerechnet.
const SOLL={'selbstcheck.0':50*20/100,'selbstcheck.2':1-20/100,'weg-a.0':50*1.2,'weg-a.1':50*1.2*.8,'weg-b.0':1.2*.8,'weg-b.1':Math.round((60-50)/60*1000)/10,'abschluss.0':80*.75*1.25};
const de=x=>String(x).replace('.',',');

async function seite(b,url,groesse,vorher){
 const c=await b.newContext({viewport:groesse,permissions:['clipboard-read','clipboard-write']}),p=await c.newPage();p.errs=[];
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});
 if(vorher)await p.addInitScript(vorher);
 await p.goto(url.startsWith('http')?url:'file://'+url);await p.waitForTimeout(80);return p
}
const tun=(p,t)=>p.locator('#fuss [data-tun="'+t+'"]').click();
const passt=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
const label=(p,sel)=>p.locator('label:has('+sel+')').click();

// Beantwortet einen Schritt. falsch wählt für den Teil j den Eintrag m.
async function antworte(p,q,falsch){
 for(const [j,t] of (q.teile||[]).entries()){
  const f=falsch?.j===j?falsch.m:null,n='input[name="t'+j+'"]';
  if(t.art==='zahl')await p.locator('#t'+j).fill(de(f??t.wert));
  if(t.art==='text')await p.locator('#t'+j).fill('Meine Antwort <b> & „Zitat“');
  if(t.art==='abstimmung')await label(p,n+'[value="1"]');
  if(t.art==='auswahl'&&!t.mehrere)await label(p,n+'[value="'+(f??t.optionen.findIndex(o=>o.richtig))+'"]');
  if(t.art==='antippen'||t.mehrere)for(const [m,o] of (t.saetze||t.optionen).entries()){const soll=!!o.richtig||f===m;if(await p.locator(n+'[value="'+m+'"]').isChecked()!==soll)await label(p,n+'[value="'+m+'"]')}
  if(t.art==='zuordnen')for(const [m,k] of t.karten.entries())await label(p,'input[name="t'+j+'_'+m+'"][value="'+(f===m?(k.ziel+1)%t.ziele.length:k.ziel)+'"]')
 }
}
const falsche=q=>(q.teile||[]).flatMap((t,j)=>t.art==='zahl'?(t.fehler||[]).map(([z,h])=>({j,m:z,h})):t.art==='zuordnen'?t.karten.map((k,m)=>({j,m,h:k.hinweis})):t.optionen&&t.art!=='abstimmung'||t.saetze?(t.saetze||t.optionen).map((o,m)=>({j,m,h:o.hinweis,r:o.richtig})).filter(x=>!x.r):[]);
const klar=t=>t.replace(/\s+/g,' ').trim();

async function durchspielen(b,datei,name,groesse,weg){
 const p=await seite(b,datei,groesse),w=name+' '+path.basename(datei)+' '+weg;
 const I=await p.evaluate(()=>INHALT);
 ok(await passt(p),w+' Karte ohne Überbreite');
 const eng=await p.evaluate(()=>{const s=[...document.querySelectorAll('.pin span')].map(e=>e.getBoundingClientRect()),g=document.querySelector('#land').getBoundingClientRect();return s.some((a,i)=>a.left<g.left-1||a.right>g.right+1||a.bottom>g.bottom||s.some((c,j)=>j>i&&a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom))});
 ok(!eng,w+' Beschriftungen haben Platz');
 await p.locator('[data-tun=weiterlernen]').click();
 for(const s of I.stationen.filter(s=>!s.weg||s.weg===weg)){
  for(const [i,q] of s.schritte.entries()){
   const v=w+' '+s.id+' '+(i+1),prf=(q.teile||[]).some(t=>!['text','abstimmung','karten'].includes(t.art));
   ok((await p.locator('#haupt h1').textContent()).trim()===q.titel,v+' Titel');
   ok(await passt(p),v+' ohne Überbreite');
   if(q.material?.length)ok(await p.evaluate(()=>{const u=e=>document.querySelector(e).getBoundingClientRect();return u('#haupt h1').bottom<=u('.material').top}),v+' Titel über dem Material');
   if(SOLL[s.id+'.'+i]!=null&&datei===MA)ok(Math.abs(SOLL[s.id+'.'+i]-q.teile.find(t=>t.art==='zahl').wert)<1e-9,v+' nachgerechnet');
   if(prf||s.abschluss){
    if(s.check){await antworte(p,q);await tun(p,'pruefen');ok((await p.locator('#meldung').textContent()).includes('Schätze dich zuerst'),v+' erst einschätzen');await label(p,'input[name=sicher][value="2"]')}
    else if(!s.abschluss){
     await tun(p,'pruefen');ok((await p.locator('#meldung').textContent()).includes('alle Teile'),v+' leer');
     ok(await p.locator('#haupt .gut').count()===0,v+' keine Lösung vorab');
     for(const f of falsche(q)){await antworte(p,q,f);await tun(p,'pruefen');const m=klar(await p.locator('#meldung').textContent());ok(f.h?m===klar(f.h):!!m,v+' Hinweis zu '+f.m+': '+m)}
     for(let h=1;h<=(q.hilfe||[]).length;h++){await tun(p,'hilfe');ok(await p.locator('.hilfe').count()===h,v+' Hilfe '+h)}
     ok(await p.locator('#fuss [data-tun=hilfe]').count()===0,v+' keine weitere Hilfe');
    }else ok(await p.locator('#fuss [data-tun=hilfe]').count()===0,v+' Abschluss ohne Hilfe');
    await antworte(p,q);await tun(p,'pruefen');
    ok((await p.locator('#meldung .gut').textContent()).startsWith(prf?'Richtig':'Abgegeben'),v+' richtig');
    ok(await p.locator('#haupt').textContent().then(t=>t.includes(prf?'Lösung':'So könnte es klingen')),v+' Lösung danach');
   }else{
    await antworte(p,q);
    if(q.loesung&&(q.teile||[]).some(t=>t.art==='text')){await tun(p,'vergleichen');ok((await p.locator('#haupt').textContent()).includes('So könnte es klingen'),v+' vergleichen')}
   }
   ok(!await p.locator('.katex-error').count(),v+' Formeln');
   await tun(p,'weiter');
  }
  if(s.check&&I.wege?.length){await p.evaluate(()=>zurKarte());ok((await p.locator('.phasen .jetzt b').textContent())===I.phasen[I.stationen.find(x=>x.weg).phase].name,w+' Phase bei der Wegwahl');await p.evaluate(()=>{sicht='vorschlag';zeige()});ok(eigene?await p.locator('.weg.vor').count()===1:await p.locator('.weg.vor').getAttribute('data-w')===I.wege.at(-1).id,w+' Vorschlag nach drei richtigen Antworten');await p.locator('.weg[data-w="'+weg+'"]').click()}
  else if(!s.abschluss)await p.locator('[data-tun=weiterlernen]').click();
 }
 ok((await p.locator('#haupt').textContent()).includes('alle Stationen bearbeitet'),w+' fertig');
 ok(await p.locator('.pin.fertig').count()===I.stationen.filter(s=>!s.weg||s.weg===weg).length,w+' Häkchen');
 await p.reload();await p.waitForTimeout(80);ok(await p.locator('.pin.fertig').count()===I.stationen.filter(s=>!s.weg||s.weg===weg).length,w+' nach Neuladen');
 if(I.zusatz?.lernblatt!==false){await p.locator('#bLernblatt').click();const l=await p.locator('#haupt').textContent();
 ok(l.includes('Meine Antwort <b> & „Zitat“')&&(eigene||l.includes('Merkkasten'))&&await passt(p),w+' Lernblatt');
 await p.locator('[data-tun=kopieren]').click();ok((await p.evaluate(()=>navigator.clipboard.readText())).includes('Meine Antwort <b>'),w+' Lernblatt kopiert')}
 if(I.woerter?.length){await p.locator('#bWoerter').click();ok(await p.locator('dialog dt').count()===I.woerter.length,w+' Wörter');await p.keyboard.press('Escape')}
 if(I.zusatz?.lehrkraft!==false){await p.evaluate(()=>{location.hash='lehrkraft'});await p.waitForTimeout(80);const k=await p.locator('#haupt').textContent();ok(I.indikatoren.every(x=>k.includes(x.text))&&k.includes('Verlaufsplan')&&await passt(p),w+' Lehreransicht')}
 ok(!p.errs.length,w+' Konsole: '+p.errs.join(' | '));await p.context().close()
}

// Zweiter Versuch, Aufgeben, Unsicherheit, Tastatur, Uhr.
async function wege(b){
 let p=await seite(b,DE,GROESSEN[0][1]);const I=await p.evaluate(()=>INHALT);
 for(const [antwort,sicher,soll] of [[true,0,'A'],[false,2,'A'],['halb',2,'B'],[true,1,'C']]){
  await p.evaluate(()=>{S=neu();sichere();geh('selbstcheck')});
  for(const [i,q] of I.stationen[1].schritte.entries()){await label(p,'input[name=sicher][value="'+sicher+'"]');await antworte(p,q,antwort===true||antwort==='halb'&&i<2?null:falsche(q)[0]);await tun(p,'pruefen');ok(await p.locator('#fuss [data-tun=pruefen]').count()===0,'Selbstcheck nur ein Versuch');await tun(p,'weiter')}
  ok(await p.locator('.weg.vor').getAttribute('data-w')===soll,'Vorschlag '+antwort+' '+sicher+' ergibt '+soll);
 }
 await p.evaluate(()=>geh('weg-a'));const q=I.stationen.find(s=>s.id==='weg-a').schritte[0];
 for(let n=0;n<3;n++){ok(await p.locator('[data-tun=aufgeben]').count()===0,'Lösung erst nach drei Versuchen');await antworte(p,q,falsche(q)[0]);await tun(p,'pruefen')}
 await tun(p,'aufgeben');ok((await p.locator('#haupt').textContent()).includes(q.loesung),'Lösung zeigen');
 await p.evaluate(()=>geh('weg-a',1));await tun(p,'weiter');await tun(p,'weiter');ok(await p.locator('.pin[data-s=weg-a]').textContent().then(t=>t.includes('noch offen')),'Übersprungenes bleibt offen');
 // Nur Tastatur: Satz antippen und prüfen.
 await p.evaluate(()=>{S=neu();geh('weg-a')});
 const drueck=async(ziel,taste)=>{for(let n=0;n<40;n++){if(await p.evaluate(z=>document.activeElement.matches(z),ziel))break;await p.keyboard.press('Tab')}await p.keyboard.press(taste)};
 await drueck('input[name=t0][value="2"]','Space');await drueck('input[name=t0][value="3"]','Space');await drueck('[data-tun=pruefen]','Enter');
 ok(await p.locator('#meldung .gut').count()===1,'Tastatur antippen');await p.keyboard.press('Enter');ok((await p.locator('h1').textContent())==='Zitat und Original','Tastatur weiter');
 await p.context().close();
 p=await seite(b,MA,GROESSEN[1][1]);
 for(const [ein,gut] of [['48',1],['48,00 €',1],['48.0',1],['96/2',1],['4 8',1],['50',0],['-48',0],['achtundvierzig',0],['4,8',0]]){
  await p.evaluate(()=>{S=neu();geh('weg-a',1)});await p.locator('#t0').fill(ein);await p.locator('#t0').press('Enter');ok(await p.locator('#meldung .gut').count()===gut,'Eingabe '+ein)}
 ok(JSON.stringify(await p.evaluate(()=>['1.250','1.250,5','0.125','−3','2,5 kg','1/0','1.2.3',''].map(zahlen)))==='[[1.25,1250],[1250.5],[0.125],[-3],[2.5],[],[],[]]','Zahlen lesen '+JSON.stringify(await p.evaluate(()=>['1.250','1.250,5','0.125','−3','2,5 kg','1/0','1.2.3',''].map(zahlen))));
 await p.evaluate(()=>{location.hash='lehrkraft'});await p.waitForTimeout(80);
 await p.locator('[data-tun=uhr]').click();await p.waitForTimeout(1700);ok(/^6:5[89]$/.test(await p.locator('.uhr strong').textContent()),'Uhr läuft');
 await p.locator('[data-tun=phase][data-d="1"]').click();await p.waitForTimeout(700);ok(/^4:59|5:00$/.test(await p.locator('.uhr strong').textContent()),'nächste Phase');
 await p.evaluate(()=>{uhrSchalten();uhr.rest=-65;malUhr('uhr')});ok(await p.locator('.uhr strong').textContent()==='1:05 drüber','Zeit überzogen');
 await p.locator('[data-tun=gross]').click();ok(await p.evaluate(()=>{const r=uhrBox();return r.width>=innerWidth-1&&r.height>=innerHeight-1;function uhrBox(){return document.getElementById('uhr').getBoundingClientRect()}}),'Groß zeigen');
 await p.context().close();
}

// Speicher: gesperrt, halb gesperrt, beim Neuladen leer, im Rahmen wie bei Claude.
async function speicher(b){
 const LS="Object.defineProperty(window,'localStorage',{get(){throw new Error('gesperrt')}});",DB="Object.defineProperty(window,'indexedDB',{get(){throw new Error('gesperrt')}});";
 const schreib=async p=>{await p.evaluate(()=>geh('auftakt'));await p.locator('#t1').fill('Bleibt das?');await p.waitForTimeout(150)};
 const da=async p=>{await p.waitForTimeout(250);await p.evaluate(()=>geh('auftakt'));return await p.locator('#t1').inputValue()==='Bleibt das?'};
 for(const [n,skript,bleibt] of [['frei','',true],['ohne localStorage',LS,true],['ohne IndexedDB',DB,true],['ganz gesperrt',LS+DB,false]]){
  const p=await seite(b,DE,GROESSEN[1][1],skript||undefined);await schreib(p);
  ok(await p.locator('#speicher').isVisible()===!bleibt,'Speicher '+n+' Hinweis');
  await p.evaluate(()=>zurKarte());await p.evaluate(()=>geh('auftakt'));ok(await p.locator('#t1').inputValue()==='Bleibt das?','Speicher '+n+' innerhalb der Seite');
  await p.reload();ok(await da(p)===bleibt,'Speicher '+n+' nach Neuladen');ok(!p.errs.length,'Speicher '+n+' '+p.errs);await p.context().close()
 }
 // Sofort nach dem letzten Klick neu laden, während nur die zweite Kopie etwas liefert. Früher fehlte dann meist der letzte Schritt.
 let verloren=0;
 for(let i=0;i<8;i++){const p=await seite(b,DE,GROESSEN[1][1],'Storage.prototype.getItem=()=>null');await p.evaluate(()=>{geh(STATIONEN[0].id);akte(STATIONEN[0].id+'.0').w={0:0,1:'x'}});await p.locator('#fuss [data-tun=weiter]').click();await p.reload();await p.waitForTimeout(200);if(!await p.evaluate(()=>S.fertig[STATIONEN[0].id]))verloren++;await p.context().close()}
 ok(!verloren,'sofort neu geladen, letzter Schritt fehlt '+verloren+' von 8');
 let p=await seite(b,DE,GROESSEN[1][1]);await schreib(p);await p.evaluate(()=>localStorage.clear());await p.reload();ok(await da(p),'localStorage beim Neuladen leer');
 for(let n=0;n<15;n++){await p.reload();if(!await da(p)){ok(false,'Neuladen '+n);break}}ok(true,'15-mal neu geladen');
 await p.evaluate(()=>{localStorage.setItem(SCHLUESSEL,'{kaputt')});await p.reload();ok(await da(p),'Kaputter Eintrag');
 await p.evaluate(()=>zurKarte());await p.locator('[data-tun=loeschen]').click();await p.locator('[data-tun=wirklich]').click();await p.waitForTimeout(150);await p.reload();ok(!await da(p)&&!p.errs.length,'Alles löschen');await p.context().close();
 p=await seite(b,DE,GROESSEN[0][1]);
 await p.setContent('<iframe sandbox="allow-scripts" style="width:900px;height:800px"></iframe>');await p.evaluate(h=>{document.querySelector('iframe').srcdoc=h},fs.readFileSync(DE,'utf8'));
 const r=p.frameLocator('iframe');await r.locator('[data-tun=weiterlernen]').click();await r.locator('#t1').fill('Im Rahmen');await r.locator('#bLernblatt').click();
 const t=await r.locator('#haupt').textContent();ok(t.includes('Im Rahmen')&&t.includes('Drucken geht hier nicht')&&await r.locator('[data-tun=drucken]').count()===0,'Im Rahmen ohne Drucken');ok(await r.locator('#speicher').isVisible(),'Im Rahmen Hinweis zum Speicher');
 ok(!p.errs.length,'Im Rahmen '+p.errs);await p.context().close()
}

// Setzt einen anderen Inhalt in die Vorlage ein, so wie es die KI tut.
function mitInhalt(quelle,aendern){
 const h=fs.readFileSync(quelle,'utf8'),m='// ===== INHALT ANFANG =====\n',a=h.indexOf(m)+m.length,e=h.indexOf('// ===== INHALT ENDE');
 const I=new Function(h.slice(a,e)+';return INHALT')();aendern(I);return h.slice(0,a)+'const INHALT='+JSON.stringify(I,null,1)+';\n'+h.slice(e)
}
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'sol-'));let nr=0;
const lege=h=>{const f=path.join(tmp,(++nr)+'.html');fs.writeFileSync(f,h);return f};
const node=f=>{const r=spawnSync(process.execPath,[path.join(D,'pruefe-inhalt.js'),f],{encoding:'utf8'});return {code:r.status,aus:r.stdout+r.stderr}};

function kaputt(){
 for(const f of [DE,MA]){const r=node(f);ok(r.code===0&&r.aus.startsWith('0 Fehler, 0 Hinweise'),'Beispiel vollständig: '+r.aus)}
 const S=(I,id)=>I.stationen.find(s=>s.id===id).schritte;
 for(const [n,f,wort] of [
  ['Ziel falsch',I=>{I.ziel='Wir lernen Belege.'},'Die Schüler …'],['Ziel zwei Sätze',I=>{I.ziel+=' Sie schreiben.'},'genau ein Satz'],
  ['keine Indikatoren',I=>{I.indikatoren=[]},'ein bis vier'],['fünf Indikatoren',I=>{I.indikatoren=Array(5).fill(I.indikatoren[0])},'ein bis vier'],
  ['Indikator ohne Aufgabe',I=>{I.indikatoren.push({text:'x',erkennbar:'y'})},'Keine Aufgabe gehört dazu'],['Aufgabe ohne Indikator',I=>{delete S(I,'weg-a')[0].indikator},'indikator fehlt'],
  ['Lösung fehlt',I=>{delete S(I,'weg-a')[0].loesung},'loesung'],['Zeiten',I=>{I.phasen[2].min=20},'42 Minuten'],['Lehrkraft fehlt',I=>{I.phasen[0].lehrkraft=''},'lehrkraft'],
  ['nichts richtig',I=>{S(I,'weg-a')[1].teile[0].optionen[1].richtig=false},'Kein Eintrag ist richtig'],['zwei richtig',I=>{S(I,'weg-a')[1].teile[0].optionen[0].richtig=true},'mehrere:true'],
  ['kein Abschluss',I=>{I.stationen.pop()},'abschluss:true'],['Hilfe im Abschluss',I=>{S(I,'abschluss')[0].hilfe=['x']},'keine Hilfe'],['Denkfehler',I=>{for(const s of I.stationen)for(const q of s.schritte)delete q.denkfehler},'denkfehler:true'],
  ['unbekannte Art',I=>{S(I,'weg-a')[0].teile[0].art='luecke'},'luecke'],['doppelte id',I=>{I.stationen[1].id='auftakt'},'doppelt'],['HTML',I=>{I.fuerDich='<b>Hallo</b>'},'HTML erscheint'],
  ['Farbe zu hell',I=>{I.aussehen.akzent='#ffcc00'},'dunklere Farbe'],['Ziel der Karte',I=>{S(I,'weg-b')[0].teile[0].karten[0].ziel=7},'gibt es nicht'],['Zeitnot',I=>{I.zeitnot=[]},'wegfällt'],['Liste mit falschem Indikator',I=>{S(I,'abschluss')[0].indikator=[1,9]},'zeigt auf keinen Eintrag'],
  ['Formel ohne Satz',I=>{I.fuerDich='Es gilt $x=1$.'},'vorlage-formeln.html'],['Weg ohne Aufgabe',I=>{I.stationen=I.stationen.filter(s=>s.weg!=='C')},'Weg C'],['Skript im Bild',I=>{S(I,'auftakt')[0].material.push({art:'bild',alt:'x',svg:'<svg onload="x()"></svg>'})},'Skripte']
 ]){const r=node(lege(mitInhalt(DE,f)));ok(r.code===1&&r.aus.includes(wort),'Prüfung findet '+n+': '+r.aus)}
 for(const [n,f,wort] of [['falsche Zahl gilt',I=>{S(I,'weg-a')[0].teile[0].fehler.push([60,'x'])},'gilt als richtig'],['Rückstrich verloren',I=>{I.fuerDich='$\frac{1}{2}$'},'Rückstrich'],['Rückstrich fehlt',I=>{I.fuerDich='$2 cdot 3$'},'fehlt ein Rückstrich'],['Formel kaputt',I=>{I.fuerDich='$\\frac{1$'},'hat einen Fehler'],['Dollar allein',I=>{I.fuerDich='Nur 5 $.'},'ohne Partner']]){const r=node(lege(mitInhalt(MA,f)));ok(r.code===1&&r.aus.includes(wort),'Prüfung findet '+n+': '+r.aus)}
 {const r=node(lege(fs.readFileSync(DE,'utf8').replaceAll('M_ORIGINAL','S')));ok(r.code===1&&r.aus.includes('lässt sich nicht lesen'),'Name doppelt vergeben: '+r.aus)}
 const r=node(lege(fs.readFileSync(DE,'utf8').replace("kennung:'","kennung:")));ok(r.code===1&&r.aus.includes('lässt sich nicht lesen'),'Tippfehler im Block: '+r.aus)
}

// Zusätze, die die Beispielstunden nicht zeigen: Rollen, Quiz, Bild, ohne Wege, 90 Minuten, alle Landkarten.
async function zusaetze(b){
 await Promise.all(['wald','kueste','berge','stadt'].map(async(karte,n)=>{
  const f=lege(mitInhalt(DE,I=>{
   I.kennung='test-'+karte;I.titel='Ein ziemlich langer Titel für eine Doppelstunde in Biologie';I.fach='Biologie';I.zeit=90;I.wege=[];I.aussehen={karte,haupt:'#0b4a3f',akzent:'#8a2be2'};
   I.phasen.push({name:'Team',min:45,schueler:'Arbeitet im Team.',lehrkraft:'Beobachten.',material:'App'});if(n===1)I.zusatz={lernblatt:false,lehrkraft:false};
   I.stationen=I.stationen.filter(s=>!s.weg||s.weg==='A');delete I.stationen[2].weg;
   I.stationen.splice(3,0,{id:'team',phase:4,name:'Teamauftrag',schritte:[{titel:'Eure Rollen',indikator:[1,3],rollen:[{name:'Leser',auftrag:'Lies laut vor.'},{name:'Prüfer',auftrag:'Suche **drei** Fehler.'}],material:[{art:'bild',alt:'Ein Kreis',svg:'<svg viewBox="0 0 100 60" width="600"><circle cx="50" cy="30" r="25" fill="#17607a"/></svg>',unter:'Bild 1'}],teile:[{art:'karten',frage:'Fragt euch ab',karten:[['Was ist eine These?','Eine Behauptung.'],['Was ist ein Beleg?','Etwas Nachprüfbares.']]},{art:'text',frage:'Ergebnis'}],loesung:'x'}]});
  }));
  const r=node(f);ok(r.code===0,'Zusätze vollständig: '+r.aus);
  const p=await seite(b,f,GROESSEN[1+n%2][1]);ok(await passt(p)&&await p.locator('.pin').count()===6,'Landkarte '+karte);
  ok(await p.evaluate(()=>{const d=[...document.querySelectorAll('.land path')].filter(e=>!e.getAttribute('class')).map(e=>e.getBoundingClientRect()),r=d.filter(x=>x.height>12);return d.length>12&&!r.some((a,i)=>r.some((c,j)=>j>i&&Math.abs(a.left+a.width/2-c.left-c.width/2)>14&&a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1))}),'Bilder überlappen nicht '+karte);
  await p.locator('.pin[data-s=team]').click();await label(p,'input[name=rolle][value="1"]');ok((await p.locator('#rolle').textContent())==='Suche drei Fehler.','Rolle');
  await p.locator('[data-tun=quizauf]').click();ok((await p.locator('.quiz .gut').textContent())==='Eine Behauptung.','Quiz');await p.locator('[data-tun=quizweiter]').click();ok((await p.locator('.quizkarte').textContent())==='Was ist ein Beleg?','Quiz weiter');
  ok(await passt(p),'Bild ohne Überbreite');
  await p.evaluate(()=>geh('selbstcheck',2));await tun(p,'weiter');ok(await p.locator('#land').count()===1,'Ohne Wege kein Vorschlag');
  ok(await p.locator('#bLernblatt').isVisible()===(n!==1),'Lernblatt abschaltbar');await p.evaluate(()=>{location.hash='lehrkraft'});await p.waitForTimeout(60);ok(await p.locator('.uhr').count()===(n===1?0:1),'Lehreransicht abschaltbar');if(n!==1)ok(await p.locator('td:has-text("Eure Rollen")').count()===2,'Aufgabe bei zwei Indikatoren');
  ok(!p.errs.length,'Zusätze '+p.errs);await p.context().close()
 }));
 const p=await seite(b,lege(mitInhalt(DE,I=>{I.ziel='x'})),GROESSEN[0][1]);ok(await p.locator('#befund').isVisible(),'Fehler steht oben auf der Seite');await p.locator('#befund a').click();await p.waitForTimeout(60);ok((await p.locator('#haupt').textContent()).includes('Fehler'),'Prüfseite');await p.context().close();
 // Druck: Plan und Lernblätter. Jede Aufgabe steht mit Material auf dem Blatt, aber keine Lösung und kein Hinweis.
 const seiten=async q=>((await q.pdf({preferCSSPageSize:true})).toString('latin1').match(/\/Type \/Page\b/g)||[]).length;
 {const q=await seite(b,MA,GROESSEN[0][1]);await q.evaluate(()=>{location.hash='lehrkraft'});await q.waitForTimeout(80);const s=await seiten(q);ok(s>=1&&s<=4,'Druck Plan '+s+' Seiten');await q.context().close()}
 await Promise.all([DE,MA].map(async f=>{
  const q=await seite(b,f,GROESSEN[0][1]),w='Lernblatt '+path.basename(f),I=await q.evaluate(()=>INHALT);
  // Drucken abfangen und das Blatt festhalten, das in diesem Moment auf der Seite steht.
  await q.evaluate(()=>{window.print=()=>{window.gedruckt=$('haupt').innerHTML};location.hash='lehrkraft'});await q.waitForTimeout(80);
  ok(await q.locator('[data-tun=leerdruck]').count()===I.wege.length+2,w+' Knöpfe');
  for(const k of ['alle',...I.wege.map(x=>x.id),'satz']){
   await q.evaluate(()=>{window.gedruckt=''});await q.locator('[data-tun=leerdruck][data-b="'+k+'"]').click();ok(await q.locator('.uhr').count()===1,w+' '+k+' danach wieder Lehreransicht');
   const r=await q.evaluate(()=>{const d=document.createElement('div');d.innerHTML=window.gedruckt;const n=s=>d.querySelectorAll(s).length;return {text:d.textContent.replace(/\s+/g,' '),aufgaben:n('.aufgabe'),linien:n('.linien i'),kreuz:[...d.querySelectorAll('.kasten')].some(x=>x.textContent),namen:n('.name')}});
   const st=I.stationen.filter(s=>k==='satz'||(k==='alle'?!s.weg:s.weg===k)),q2=st.flatMap(s=>s.schritte),teile=q2.flatMap(x=>x.teile||[]);
   ok(r.aufgaben===q2.length&&r.namen===(k==='satz'?I.wege.length+1:1),w+' '+k+' alle Aufgaben');
   ok(r.linien===teile.filter(t=>t.art==='text').reduce((s,t)=>s+(t.zeilen||3),0)&&!r.kreuz,w+' '+k+' Schreiblinien '+r.linien);
   const roh=x=>x.replace(/\*\*/g,'').replace(/\s+/g,' '),ohne=x=>!x.includes('$');
   const soll=[...q2.flatMap(x=>[x.titel,x.text,...(x.material||[]).flatMap(m=>[m.text,m.kopf&&!Array.isArray(m.kopf)?m.kopf:null])]),...teile.flatMap(t=>[t.frage,...(t.optionen||t.saetze||t.karten||[]).map(o=>o.text)])].filter(x=>x&&ohne(x));
   for(const x of soll)if(!r.text.includes(roh(x)))ok(false,w+' '+k+' fehlt: '+x);
   const nie=[...q2.flatMap(x=>[x.loesung,...(x.hilfe||[])]),...teile.flatMap(t=>[...(t.optionen||t.saetze||t.karten||[]).map(o=>o.hinweis),...(t.fehler||[]).map(z=>z[1])])].filter(x=>x&&ohne(x)&&!soll.includes(x));
   const leck=nie.filter(x=>r.text.includes(roh(x)));ok(!leck.length,w+' '+k+' verrät nichts: '+leck);
   await q.evaluate(()=>{window.alt=$('haupt').innerHTML;$('haupt').innerHTML=window.gedruckt});const s=await seiten(q);await q.evaluate(()=>{$('haupt').innerHTML=window.alt});
   ok(s===(k==='alle'?2:k==='satz'?I.wege.length+2:1),w+' '+k+' '+s+' Seiten')
  }
  // Das eigene Blatt zeigt die Antworten des Schülers.
  await q.evaluate(()=>{S=neu();S.weg='A';const s=STATIONEN.find(x=>x.check);akte(s.id+'.0').sicher=1;sicht='lernblatt';location.hash='karte'});await q.waitForTimeout(80);await q.evaluate(()=>{sicht='lernblatt';zeige()});
  ok((await q.locator('.kasten').allTextContents()).filter(Boolean).length===1&&await q.locator('.aufgabe h3 b').allTextContents().then(x=>x.includes('A1')&&!x.includes('B1')),w+' eigenes Blatt');
  await q.setViewportSize(GROESSEN[2][1]);ok(await passt(q),w+' am kleinen Handy');ok(!q.errs.length,w+' '+q.errs);await q.context().close()
 }));
}
async function fotos(b){
 const O=path.join(D,'ansichten');fs.mkdirSync(O,{recursive:true});
 const foto=async(datei,f,g,js)=>{const c=await b.newContext({viewport:g,deviceScaleFactor:2,reducedMotion:'reduce'}),p=await c.newPage();await p.goto('file://'+f);if(js)await p.evaluate(js);await p.waitForTimeout(250);await p.screenshot({path:path.join(O,datei)});await c.close()};
 const T={width:1280,height:800},H={width:390,height:844};
 await Promise.all([foto('01-landkarte.png',DE,T),
  foto('02-hinweis-zum-fehler.png',DE,T,()=>{geh('weg-a',1);akte('weg-a.1').w[0]=0;pruefe();TUN.hilfe()}),
  foto('03-handy-antippen.png',DE,H,()=>{geh('weg-a');akte('weg-a.0').w[0]=[2];pruefe()}),
  foto('04-mathe-formeln.png',MA,T,()=>{geh('weg-b');akte('weg-b.0').w[0]='0,96';pruefe()}),
  foto('05-lehrkraft.png',DE,{width:1280,height:1100},()=>{location.hash='lehrkraft'}),
  foto('07-auftakt-material.png',DE,T,()=>geh('auftakt')),
  // Musterblatt für die Werkstatt, so wie es aus der Lehreransicht kommt.
  (async()=>{const p=await b.newPage();await p.goto('file://'+DE);await p.evaluate(()=>{$('haupt').innerHTML=leeresBlatt('satz')});await p.pdf({path:path.join(D,'lernblatt-deutsch.pdf'),preferCSSPageSize:true});await p.close()})(),
  foto('06-handy-landkarte.png',MA,H,()=>{for(const k of ['auftakt','selbstcheck'])S.fertig[k]=true;zeige();scrollTo(0,420)})])
}
(async()=>{
 const b=await chromium.launch();
 try{
  if(eigene){const p=await seite(b,eigene,GROESSEN[0][1]),W=await p.evaluate(()=>INHALT.wege?.length?INHALT.wege.map(w=>w.id):[null]);await p.context().close();await Promise.all(GROESSEN.flatMap(([n,g])=>W.map(w=>durchspielen(b,eigene,n,g,w))))}
  else   await Promise.all([
   ...GROESSEN.flatMap(([n,g])=>['A','B','C'].map(w=>durchspielen(b,DE,n,g,w))),...GROESSEN.flatMap(([n,g])=>['A','B'].map(w=>durchspielen(b,MA,n,g,w))),
   wege(b),speicher(b),zusaetze(b),(async()=>kaputt())()]);
  if(bilder)await fotos(b);
 }catch(e){fails++;console.log('ABBRUCH',e.message)}
 await b.close();if(!bilder)fs.rmSync(tmp,{recursive:true});else console.log('Druckproben in',tmp);
 console.log(checks+' Prüfungen, '+fails+' Fehler');process.exit(fails?1:0)
})();
