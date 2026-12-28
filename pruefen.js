// Browserprüfung der SOL-Werkstatt. Aufruf: node pruefen.js [Ordner] [--bilder | --nur-bilder]
// Rechnet jede Aufgabe unabhängig nach, prüft jede typische Fehleingabe und alle 16 Einstellungen
// am Desktop und am Handy.
const {chromium}=require('playwright');
const path=require('path');
const dir=path.resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))||__dirname),nurBilder=process.argv.includes('--nur-bilder'),bilder=nurBilder||process.argv.includes('--bilder');
let fails=0,checks=0;
const ok=(c,msg)=>{checks++;if(!c){fails++;console.log('FEHLER',msg)}};
const nk=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
const bin=(n,p,k)=>nk(n,k)*p**k*(1-p)**(n-k);
const summe=(n,p,a,b)=>{let s=0;for(let k=a;k<=b;k++)s+=bin(n,p,k);return s};
// Eigene Rechnung, ohne die Werte aus inhalt.js.
const proz=x=>Math.round(x*1000)/10;
const SOLL={spiel:proz(summe(20,.1,2,20)),handy:(24*40+40)-(420+24*15)};
// Die Berufsbeispiele rechnen mit denselben Zahlen.
SOLL.maschine=SOLL.spiel;SOLL.tablet=SOLL.handy;
const FEHLERWERTE={
 spiel:[proz(bin(20,.1,2)),proz(summe(20,.1,0,1)),proz(summe(20,.1,3,20)),proz(1-bin(20,.1,0))],
 handy:[960-780,40-15,24*(40-15),1000-24*15,1000,780]};
FEHLERWERTE.maschine=FEHLERWERTE.spiel;FEHLERWERTE.tablet=FEHLERWERTE.handy;
const TAB={spiel:[0,1,2,3].map(k=>bin(20,.1,k))};
TAB.maschine=TAB.spiel;
const de=x=>String(x).replace('.',',');

(async()=>{
 // Jede Größe bekommt einen eigenen Browser. Sonst überschreiben sich die Läufe gegenseitig die Zwischenablage.
 if(!nurBilder)await Promise.all([['Desktop',{width:1366,height:850}],['Handy',{width:390,height:844}],['klein',{width:340,height:640}]].map(async([name,groesse])=>{
  const b=await chromium.launch(),ctx=await b.newContext({viewport:groesse,permissions:['clipboard-read','clipboard-write'],hasTouch:name!=='Desktop'});
  const p=await ctx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()!=='log')errs.push(m.text())});
  await p.goto('file://'+dir+'/index.html');
  const stelle=(id,v)=>p.locator('.paar label:has(input[name="'+id+'"][value="'+v+'"])').click();
  for(const [fach,ks] of [['mathe',['spiel','maschine']],['wirtschaft',['handy','tablet']]]){
   if(!await p.locator('input[name=fach][value='+fach+']').isChecked())await stelle('fach',fach);
   for(const k of ks){
    const bezug=k===ks[0]?'alltag':'beruf';
    if(!await p.locator('input[name=bezug][value='+bezug+']').isChecked()){await stelle('bezug',bezug);ok((await p.locator('#satz q').textContent())===await p.evaluate(k=>BEISPIELE[k].satz,k),name+' '+k+' Satz zum Bezug')}
    ok(await p.evaluate(k=>beispiel()===BEISPIELE[k],k)&&(await p.locator('.probe').textContent()).includes(bezug==='alltag'?'Alltag':k==='tablet'?'Pflege':'Technik'),name+' '+k+' Beispiel zum Bezug');
    if(TAB[k]){
     const d=await p.evaluate(k=>BEISPIELE[k].tabelle[2].map(z=>+z[1].replace(',','.')),k);
     ok(d.every((v,i)=>Math.abs(v-TAB[k][i])<=0.00005001),k+' Tabelle');
    }
    ok(JSON.stringify(await p.evaluate(k=>BEISPIELE[k].fehler.map(f=>f[0]),k))===JSON.stringify(FEHLERWERTE[k]),k+' Fehlerwerte');
    for(const h of ['wenig','viel'])for(const z of ['45','90']){
     const w=name+' '+k+' '+h+' '+z;
     for(const [id,v] of [['hilfe',h],['zeit',z]])if(!await p.locator('input[name='+id+'][value="'+v+'"]').isChecked()){
      await stelle(id,v);
      ok((await p.locator('#satz q').textContent()).length>20,w+' Satz an die KI');
      await p.waitForTimeout(450);
      const sicht=await p.evaluate(()=>{const r=document.querySelector('.neu').getBoundingClientRect(),q=document.querySelector('.pult').getBoundingClientRect();return r.top>=0&&r.top<(innerWidth<900?q.top:innerHeight)-60&&(r.top<120||r.bottom<=(innerWidth<900?q.top:innerHeight)+1)});
      ok(sicht,w+' geänderter Teil sichtbar nach '+id);
      ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.pult')).visibility==='visible'),w+' Leiste bleibt nach '+id);
     }
     ok(await p.locator('.station').count()===(z==='90'?7:4),w+' Stationen');
     const min=await p.locator('.station small').allTextContents();
     ok(min.reduce((s,t)=>s+parseInt(t),0)===+z,w+' Minuten');
     ok(await p.locator('.woerter').count()===(h==='viel'?1:0),w+' Wörter');
     ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' keine Überbreite');
     const eng=await p.evaluate(()=>{const s=[...document.querySelectorAll('.station span')].map(e=>e.getBoundingClientRect()),g=document.querySelector('.landkarte').getBoundingClientRect();
      return s.some((a,i)=>a.left<g.left||a.right>g.right||s.some((c,j)=>j>i&&a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom))||[...document.querySelectorAll('.paar span')].some(e=>e.scrollWidth>e.clientWidth)});
     ok(!eng,w+' Beschriftungen haben Platz');
    }
    for(const f of [...FEHLERWERTE[k],999]){
     await p.locator('#zahl').fill(de(f));await p.locator('#pruefen').click();
     const m=await p.locator('.meldung').textContent();
     ok(!await p.locator('.meldung.gut').count(),k+' '+f+' gilt nicht als richtig');
     ok((f===999)===m.startsWith('Das passt noch nicht'),k+' '+f+' Hinweis: '+m);
    }
    for(let i=1;i<=3;i++){await p.locator('#mehrHilfe').click();ok(await p.locator('.stufe').count()===i,k+' Hilfe '+i)}
    ok(await p.locator('#mehrHilfe').count()===0,k+' keine vierte Hilfe');
    await p.locator('.abstimmung label').nth(0).click();
    await p.locator('#zahl').fill(de(SOLL[k]));await p.locator('#zahl').press('Enter');
    ok(await p.locator('.meldung.gut').count()===1,name+' '+k+' Lösung '+SOLL[k]);
    ok(!await p.locator('.katex-error').count(),k+' Formeln');
   }
  }
  if(name!=='Desktop'){
   const frei=()=>p.evaluate(()=>getComputedStyle(document.querySelector('.pult')).visibility==='hidden');
   await p.locator('#zahl').focus();await p.waitForTimeout(400);ok(await frei(),name+' Leiste weicht der Tastatur');
   await p.locator('#pruefen').click();await p.waitForTimeout(700);ok(!await frei()&&await p.locator('.meldung').count()===1,name+' Prüfen wirkt, Leiste kommt zurück');
   await p.locator('#kopieren').scrollIntoViewIfNeeded();await p.waitForTimeout(500);ok(await frei(),name+' Leiste weicht dem Auftrag');
  }
  ok(!await p.locator('#fWunsch').isVisible()&&!await p.locator('#fGruppe').isVisible()&&await p.locator('#fThema').isVisible(),name+' nur Fach, Thema und Bezug offen');
  await p.locator('#mehr summary').click();
  await p.locator('#fThema').fill('Angebot und Nachfrage');await p.locator('#fWunsch').fill('Ein Plakat <b>');
  await p.locator('#kopieren').click();
  const t=await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');
  ok(t.includes('Thema: Angebot und Nachfrage')&&t.includes('Ein Plakat <b>')&&t.includes('Fach: Wirtschaft')&&t.includes('Drei Stufen')&&t.includes('90 Minuten'),name+' kopierter Auftrag');
  ok(!/Rechnung|Rechne |Zahlen/.test(t.split('Ablauf:')[1]||'Rechnung'),name+' Auftrag bleibt fachneutral');
  // Eigenes Fach: Der Auftrag darf kein Beispiel und kein Thema der Vorschau mitnehmen.
  const auftrag=()=>p.locator('#prompt').textContent();
  const fremdes=['Mathematik','Wirtschaft','Handyspiels','Trainings-App','Binomial','Vertrag','Ratenzahlung'];
  await p.locator('#fThema').fill('');await p.locator('#fWunsch').fill('');
  await p.evaluate(()=>scrollTo(0,0));await p.locator('[data-zumfach]:visible').first().click();await p.waitForTimeout(900);
  ok(await p.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return document.activeElement.id==='fFach'&&r.top>=0&&r.bottom<=innerHeight}),name+' Verweis führt zum Fach');
  for(const f of ['mathe','wirtschaft']){
   await p.locator('input[name=fach][value='+f+']').evaluate(e=>e.click());
   await p.locator('#fFach').fill('');ok((await auftrag()).includes('Fach: '+(f==='mathe'?'Mathematik':'Wirtschaft'))&&(await auftrag()).includes('Mein Beispiel dafür ist'),name+' '+f+' ohne eigenes Fach');
   for(const fach of ['Deutsch','Englisch','Biologie']){
    await p.locator('#fFach').fill(fach);let a=await auftrag();
    ok(a.includes('Fach: '+fach+'\n')&&a.includes('Thema: Frage mich danach.')&&!fremdes.some(x=>a.includes(x)),name+' '+f+' '+fach+' ohne Thema');
    await p.locator('#fThema').fill('Eigenes Thema');a=await auftrag();
    ok(a.includes('Thema: Eigenes Thema')&&a.includes('Schlage mir drei Behauptungen vor'),name+' '+f+' '+fach+' mit Thema');await p.locator('#fThema').fill('');
   }
  }
  await p.locator('input[name=fach][value=mathe]').evaluate(e=>e.click());await p.locator('#fFach').fill('Mathe');ok((await auftrag()).includes('Fach: Mathematik')&&(await auftrag()).includes('Binomial'),name+' Mathe ist Mathematik');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' Auftrag ohne Überbreite');
  // Bezug: unten umstellen, Vorschau zieht mit. Jeder Schwerpunkt, frei eingetragen oder offen.
  const bezug=v=>p.locator('.paar label:has(input[name=bezugAuftrag][value="'+v+'"])').click(),punkt=v=>p.locator('.paar label:has(input[name=schwerpunkt][value="'+v+'"])').click();
  const berufsregeln=a=>a.includes('Der Beruf liefert die Situation')&&a.includes('e) Berufliche Angaben, die ich fachlich prüfen soll');
  if(await p.locator('input[name=bezugAuftrag][value=beruf]').isChecked())await bezug('alltag');
  let q=await auftrag();
  ok(q.includes('Bezug: Alltag\n')&&q.includes('aus ihrem Alltag. Mein Beispiel dafür ist die Statistik')&&!q.includes('Beruf')&&!await p.locator('#schwerpunkte').isVisible(),name+' Bezug Alltag');
  await p.locator('#fGenauer').fill('Basketball');q=await auftrag();
  ok(q.includes('Lebenswelt: Basketball\n')&&q.includes('Fach, Thema und Lebenswelt passen')&&!q.includes('Handyspiel'),name+' eigene Lebenswelt');
  await p.locator('#fGenauer').fill('');await bezug('beruf');await p.waitForTimeout(400);q=await auftrag();
  ok(q.includes('Bezug: Beruf\nEinstieg: Die Schüler prüfen eine Behauptung aus dem Beruf. Mein Beispiel dafür ist der Prüfbericht')&&berufsregeln(q)&&!q.includes('Alltag'),name+' Bezug Beruf');
  ok(await p.locator('input[name=bezug][value=beruf]').isChecked()&&(await p.locator('.probe').textContent()).includes('Technik')&&await p.locator('input[name=bezugAuftrag][value=beruf]').evaluate(e=>{const r=e.closest('label').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),name+' Vorschau zieht mit, Seite bleibt stehen');
  for(const s of ['Wirtschaft','Technik','Gesundheit','Soziales']){await punkt(s);q=await auftrag();ok(q.includes('Schwerpunkt: '+s+'\n')&&q.includes('Fach, Thema und Schwerpunkt passen')&&!q.includes('Prüfbericht'),name+' Schwerpunkt '+s)}
  await p.locator('#fGenauer').fill('Kita');ok((await auftrag()).includes('Schwerpunkt: Soziales, genauer: Kita\n'),name+' Schwerpunkt genauer');
  await punkt('');ok((await auftrag()).includes('Schwerpunkt: Kita\n'),name+' freier Schwerpunkt');
  await p.locator('#fGenauer').fill('');await p.locator('#fFach').fill('Deutsch');q=await auftrag();ok(q.includes('Schwerpunkt: Frage mich danach.')&&!q.includes('Prüfbericht'),name+' Schwerpunkt offen');
  ok(await p.evaluate(()=>![...document.querySelectorAll('.felder .paar span')].some(e=>e.scrollWidth>e.clientWidth)),name+' Schwerpunkte haben Platz');
  await p.locator('#fFach').fill('Mathe');await bezug('alltag');
  // Ziel, Indikatoren und Verlaufsplan. Beide Wege, leere und eingefügte Angaben, beide Zeiten.
  const knopf=(n,v)=>p.locator('.paar label:has(input[name='+n+'][value="'+v+'"])').click();
  let z=await auftrag();
  ok(z.includes('- Schlage mir beides vor.')&&!z.includes('Mein Ziel')&&!await p.locator('#fZiel').isVisible(),name+' KI schlägt Ziel vor');
  ok(z.indexOf('a) Ziel, Indikatoren')>0&&z.indexOf('a) Ziel, Indikatoren')<z.indexOf('b) Verlaufsplan als Tabelle: Phase mit Zeit, Tun der Schüler, Tun der Lehrkraft, Material')&&z.indexOf('b) Verlaufsplan')<z.indexOf('Baue erst nach meinem Ja'),name+' Reihenfolge Ziel, Verlauf, Ja, Bau');
  ok(['Indikator, Aufgabe, Lösung, woran','Jede Aufgabe gehört zu einem Indikator','Alle Lernwege führen zum selben Ziel','Typischer Denkfehler: Schlage mir einen vor','Plan für Zeitnot'].every(s=>z.includes(s)),name+' didaktische Vorgaben');
  await knopf('zielweg','ich');z=await auftrag();
  ok(z.includes('- Schlage mir beides vor.')&&await p.locator('#fZiel').isVisible(),name+' leere Felder: KI schlägt vor');
  await p.locator('#fZiel').fill('Die Schüler beurteilen,\nob ein Beleg trägt.');z=await auftrag();
  ok(z.includes('Mein Ziel: Die Schüler beurteilen, ob ein Beleg trägt.\n')&&z.includes('Meine Indikatoren: Schlage mir welche vor')&&z.includes('Ändere nichts ohne mein Ja.'),name+' nur Ziel');
  await p.locator('#fIndikatoren').fill('\u2022 Sie unterscheiden These und Beleg.\n\n2. Sie vergleichen 3 Zitate.\n3 Belege nennen sie.');z=await auftrag();
  ok(z.includes('  1. Sie unterscheiden These und Beleg.\n  2. Sie vergleichen 3 Zitate.\n  3. 3 Belege nennen sie.\n'),name+' Indikatoren als Liste');
  await p.locator('#fZiel').fill('');ok((await auftrag()).includes('Mein Ziel: Schlage mir eines vor'),name+' nur Indikatoren');
  await p.locator('#fFehler').fill('Zitat gilt als Beweis');ok((await auftrag()).includes('Typischer Denkfehler: Zitat gilt als Beweis\n'),name+' eigener Denkfehler');
  await p.locator('.felder details').first().locator('summary').click();
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&![...document.querySelectorAll('.felder *')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.matches('input[type=radio],textarea'))),name+' Felder ohne Überbreite');
  await knopf('zielweg','ki');ok(!(await auftrag()).includes('Sie unterscheiden These'),name+' zurück zum Vorschlag der KI');
  for(const [zeit,drin,raus] of [['45','höchstens 4 Minuten','Gegenprobe'],['90','Sie ist die Gegenprobe','höchstens 4 Minuten']]){
   await p.locator('input[name=zeit][value="'+zeit+'"]').evaluate(e=>{if(!e.checked)e.click()});z=await auftrag();
   ok(z.includes(drin)&&!z.includes(raus)&&z.includes('Löse zum Schluss allein')===(zeit==='45'),name+' Abschluss bei '+zeit);
  }
  ok(await p.locator('#einwaende dt').count()===6&&await p.evaluate(()=>document.querySelector('.auftakt a.leise').hash==='#einwaende'&&!/\p{Extended_Pictographic}/u.test(document.body.innerText)),name+' Einwände da, keine Emojis');
  // Mitnehmen: Auftrag und Schritte passen immer zur gewählten KI.
  for(const [knopf,ki,andere,wort] of [['#kiWechsel','ChatGPT','Claude','@Sites'],['input[name=ki][value=claude]','Claude','ChatGPT','Artefakt']]){
   await p.locator(knopf).evaluate(e=>e.click());
   const a=await auftrag(),s=await p.locator('#mitnehmen').textContent();
   ok(a.includes(wort)&&!a.includes(ki==='Claude'?'@Sites':'Artefakt'),name+' Auftrag für '+ki);
   const url='https://raw.githubusercontent.com/TimonNetzel/sol-werkstatt/main/vorlage/vorlage.html';
   ok(ki==='Claude'?a.includes('Lade '+url+' ')&&!a.includes('angehängt'):a.includes('als HTML-Datei angehängt')&&!a.includes(url),name+' Vorlage für '+ki);
   ok(a.includes('nur den Block INHALT')&&a.includes('#pruefung')&&await p.locator((ki==='Claude'?'#vorlageHinweis':'#einfuegen')+' a[download]').count()===2&&await p.locator('#bildDatei').isVisible()===(ki!=='Claude')&&await p.locator('#vorlageHinweis').isVisible()===(ki==='Claude'),name+' Vorlage laden '+ki);
   ok(s.includes('Du nutzt '+ki)&&s.includes('Lieber '+andere+'?')&&s.includes(ki==='Claude'?'Claude Pro kostet':'ChatGPT Plus kostet'),name+' Schritte für '+ki);
   ok(await p.locator('input[name=ki][value='+ki.toLowerCase()+']').isChecked(),name+' Schalter '+ki);
   ok(await p.locator('#bildOeffnen .wahl').count()===1&&await p.locator('#bildTeilen .wahl').count()===1,name+' Bilder '+ki);
   ok(await p.evaluate(()=>[...document.querySelectorAll('#mitnehmen a')].every(a=>/^(https|file):/.test(a.href)&&a.textContent.trim())),name+' Links '+ki);
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&![...document.querySelectorAll('.fenster *,.weitere *')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')),name+' Mitnehmen ohne Überbreite '+ki);
  }
  for(let i=0;i<3;i++){await p.locator('[data-wunsch="'+i+'"]').click();await p.waitForTimeout(60);ok(await p.evaluate(()=>navigator.clipboard.readText())===await p.evaluate(i=>WUENSCHE[i],i),name+' Satz '+i+' kopiert')}
  ok(await p.evaluate(()=>[...document.querySelectorAll('.bilder img')].every(i=>i.complete&&i.naturalWidth===640&&i.alt)),name+' Bilder geladen');
  for(let i=0;i<4;i++)await p.locator('#liste label').nth(i).click();
  ok((await p.locator('#listeStand').textContent()).startsWith('Alles geprüft'),name+' Liste fertig');
  await p.locator('#liste label').first().click();ok(await p.locator('#listeStand').textContent()==='Noch ein Punkt.',name+' Liste offen');
  if(name!=='Desktop')ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.pult')).visibility==='hidden'),name+' Leiste verdeckt Mitnehmen nicht');
  ok(await p.evaluate(()=>[...document.querySelectorAll('a[href^="vorlage/"]')].length)===5&&['vorlage.html','vorlage-formeln.html','lernblatt-deutsch.pdf'].every(f=>require('fs').existsSync(dir+'/vorlage/'+f)),name+' Vorlagen liegen bereit');
  await p.locator('#mitnehmen a[href="beispiel-deutsch.html"]').click();await p.waitForLoadState();ok((await p.title()).includes('Beleg')&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' Beispielstunde öffnet sich');
  // Erleben: beide Wege, einmal mit und einmal ohne Fehler, danach der Blick dahinter.
  await p.goto('file://'+dir+'/index.html');
  ok(await p.evaluate(()=>{const r=document.querySelector('.zuerst a').getBoundingClientRect(),u=document.querySelector('.pult').getBoundingClientRect(),k=[...document.querySelectorAll('.kopf .breit>*,.kopf a')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);return r.bottom<=(innerWidth<900?u.top:innerHeight)&&k.every(x=>x.right<=innerWidth&&x.height<50)}),name+' Erleben ohne Rollen sichtbar');
  for(const [weg,fehler] of [['A',true],['B',false]]){
   await p.goto('file://'+dir+'/index.html');await p.locator(weg==='A'?'.zuerst a':'.kopf a[href="erleben.html"]').click();await p.waitForLoadState();
   const v=name+' Erleben '+weg,tun=t=>p.locator('#fuss [data-tun="'+t+'"]').click(),nimm=(n,w)=>p.locator('label:has(input[name="'+n+'"][value="'+w+'"])').click();
   await p.evaluate(()=>{S=neu();sichere();zurKarte()});
   ok((await p.locator('#gast').textContent()).startsWith('Du bist jetzt Schüler')&&await p.locator('#dahinter').count()===0,v+' Rahmen');
   await p.locator('[data-tun=weiterlernen]').click();await nimm('t0',0);await p.locator('#t1').fill('Wann war der Test?');await tun('weiter');
   await p.locator('[data-tun=weiterlernen]').click();for(const w of [1,2]){await nimm('sicher',2);await nimm('t0',w);await tun('pruefen');await tun('weiter')}
   ok(await p.locator('.weg.vor').getAttribute('data-w')==='B',v+' Vorschlag');await p.locator('.weg[data-w='+weg+']').click();
   if(weg==='A'){await p.locator('#t0').fill('81');await p.locator('#t1').fill('56');await tun('pruefen');ok((await p.locator('#meldung').textContent()).includes('5 Minuten'),v+' Hinweis');await p.locator('#t0').fill('42');await tun('pruefen');await tun('weiter');await nimm('t0',1);await tun('pruefen')}
   else{await nimm('t0',0);await nimm('t0',2);await tun('pruefen')}
   ok(await p.locator('#meldung .gut').count()===1,v+' gelöst');await tun('weiter');
   await p.locator('[data-tun=weiterlernen]').click();await p.locator('#t0').fill('Schreib auf, 56 statt 42 %.');await tun('weiter');ok(await p.locator('#dahinter').count()===0,v+' noch nicht fertig');
   await p.locator('[data-tun=weiterlernen]').click();await nimm('t0',1);await p.locator('#t1').fill('Handy B, 20 Stunden.');await tun('pruefen');await tun('weiter');
   const d=await p.locator('#dahinter').textContent();
   ok(d.includes('Dein Tipp am Anfang war „Ja“')&&d.includes(weg==='A'?'schlug Weg B vor. Du hast Weg A gewählt':'schlug Weg B vor. Du bist ihn gegangen')&&d.includes(fehler?'Bei „Mias Test ist in einer Woche“':'Wer „Wer nach 5 Minuten vorn liegt')&&!/undefined|null/.test(d),v+' Blick dahinter: '+d);
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&scrollY===0),v+' ohne Überbreite');
   await p.reload();await p.waitForTimeout(100);ok(await p.locator('#dahinter').count()===1,v+' nach Neuladen');
   await p.locator('#dahinter a[href="#lehrkraft"]').click();await p.waitForTimeout(80);ok((await p.locator('#gast').textContent()).startsWith('So sieht es')&&await p.locator('#dahinter').count()===0&&(await p.locator('#haupt').textContent()).includes('Verlaufsplan'),v+' Lehransicht');
   await p.locator('#haupt a[href="#karte"]').click();await p.waitForTimeout(80);await p.locator('#dahinter a.haupt').click();await p.waitForLoadState();await p.waitForTimeout(200);
   ok(p.url().endsWith('index.html#umbauen')&&await p.evaluate(()=>{const r=document.querySelector('#umbauen').getBoundingClientRect();return r.top>=-1&&r.top<200}),v+' weiter zum Umbauen')
  }
  ok(!errs.length,name+' Konsole: '+errs.join(' | '));
  await b.close();
 }));
 if(bilder){
  const b=await chromium.launch();
  const foto=async(datei,groesse,tun,ganz)=>{
   const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/index.html');
   if(tun)await tun(p,(id,v)=>p.locator('.paar label:has(input[name="'+id+'"][value="'+v+'"])').click());
   await p.waitForTimeout(3000);await p.screenshot({path:dir+'/ansichten/'+datei,fullPage:!!ganz});await p.close()};
  const fotos=[],D={width:1366,height:850},H={width:390,height:844};
  fotos.push(foto('01-start.png',D));
  fotos.push(foto('02-wirtschaft-mehr-hilfe.png',D,async(p,s)=>{await s('fach','wirtschaft');await s('zeit','90');await s('hilfe','viel');await p.locator('#zahl').fill('180');await p.locator('#pruefen').click();await p.locator('#mehrHilfe').click()},true));
  fotos.push(foto('03-handy.png',H));
  fotos.push(foto('04-handy-doppelstunde.png',H,async(p,s)=>{await s('zeit','90')}));
  fotos.push(foto('05-handy-aufgabe.png',H,async(p,s)=>{await s('bezug','beruf')}));
  const teil=(datei,groesse,ki)=>(async()=>{const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/index.html');await p.locator('input[name=ki][value='+ki+']').evaluate(e=>e.click());await p.waitForTimeout(500);await p.addStyleTag({content:'.pult{display:none}'});await p.locator('#mitnehmen').screenshot({path:dir+'/ansichten/'+datei});await p.close()})();
  fotos.push(teil('06-mitnehmen-claude.png',D,'claude'),teil('07-mitnehmen-handy-chatgpt.png',H,'chatgpt'));
  const ziel=(datei,groesse,ich)=>(async()=>{const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/index.html');await p.addStyleTag({content:'.pult{display:none}.zettel pre{max-height:none!important}'});
   await p.locator('#fFach').fill('Deutsch');await p.locator('#fThema').fill('Belege in einem Kommentar prüfen');
   if(!ich){await p.locator('input[name=bezugAuftrag][value=beruf]').evaluate(e=>e.click());await p.locator('input[name=schwerpunkt][value=Gesundheit]').evaluate(e=>e.click());await p.locator('#fGenauer').fill('Pflege, Umgang mit Medikamenten')}
   if(ich){await p.locator('input[name=zielweg][value=ich]').evaluate(e=>e.click());await p.locator('#fZiel').fill('Die Schüler beurteilen, ob ein Beleg die These eines Kommentars trägt.');await p.locator('#fIndikatoren').fill('Die Schüler unterscheiden These und Beleg im Text.\nSie vergleichen ein gekürztes Zitat mit dem Original.\nSie begründen ihr Urteil mit einer Textstelle.')}
   await p.evaluate(()=>document.activeElement.blur());
   await p.locator('#auftrag').screenshot({path:dir+'/ansichten/'+datei});await p.close()})();
  fotos.push(ziel('08-auftrag-ki-schlaegt-vor.png',D,false),ziel('09-auftrag-ich-gebe-ein.png',D,true),ziel('10-auftrag-handy.png',H,true));
  const erleben=(datei,groesse,tun)=>(async()=>{const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/erleben.html');await p.evaluate(tun);await p.waitForTimeout(6500);await p.screenshot({path:dir+'/ansichten/'+datei,fullPage:datei.includes('dahinter')});await p.close()})();
  const fertig=()=>{S.weg='A';S.a={'auftakt.0':{w:{0:0,1:'Wann?'}},'selbstcheck.0':{w:{0:1},ok:true,n:1,sicher:2,hilfe:0},'selbstcheck.1':{w:{0:2},ok:true,n:1,sicher:2,hilfe:0},'weg-a.0':{w:{0:'42',1:'56'},ok:true,n:2,hilfe:0},'weg-a.1':{w:{0:1},ok:true,n:1,hilfe:0},'rat.0':{w:{0:'Schreib auf.'}},'abschluss.0':{w:{0:1,1:'B'},ok:true,n:1}};for(const s of meinWeg())S.fertig[s.id]=true;sichere();zurKarte()};
  const versuch=()=>{geh('weg-a');akte('weg-a.0').w={0:'81',1:'56'};pruefe();scrollTo(0,0)};
  fotos.push(erleben('11-erleben-start.png',D,()=>{}),erleben('12-erleben-hinweis.png',D,versuch),erleben('13-erleben-dahinter.png',D,fertig),erleben('14-erleben-handy.png',H,()=>geh('auftakt')),erleben('15-erleben-dahinter-handy.png',H,fertig));
  await Promise.all(fotos);await b.close()
 }
 console.log(checks+' Prüfungen, '+fails+' Fehler');process.exit(fails?1:0)
})();
