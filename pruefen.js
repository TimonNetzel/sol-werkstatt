// Browserprüfung der SOL-Werkstatt. Aufruf: node pruefen.js [Ordner] [--bilder]
// Rechnet jede Aufgabe unabhängig nach, prüft jede typische Fehleingabe und alle 16 Einstellungen
// am Desktop und am Handy.
const {chromium}=require('playwright');
const path=require('path');
const dir=path.resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))||__dirname),bilder=process.argv.includes('--bilder');
let fails=0,checks=0;
const ok=(c,msg)=>{checks++;if(!c){fails++;console.log('FEHLER',msg)}};
const nk=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
const bin=(n,p,k)=>nk(n,k)*p**k*(1-p)**(n-k);
const summe=(n,p,a,b)=>{let s=0;for(let k=a;k<=b;k++)s+=bin(n,p,k);return s};
// Eigene Rechnung, ohne die Werte aus inhalt.js.
const proz=x=>Math.round(x*1000)/10;
const SOLL={spiel:proz(summe(20,.1,2,20)),korb:proz(summe(10,.7,7,10)),handy:(24*40+40)-(420+24*15),sneaker:12*15+9-150};
const FEHLERWERTE={
 spiel:[proz(bin(20,.1,2)),proz(summe(20,.1,0,1)),proz(summe(20,.1,3,20)),proz(1-bin(20,.1,0))],
 korb:[proz(bin(10,.7,7)),proz(summe(10,.7,8,10)),proz(summe(10,.7,0,6)),proz(summe(10,.7,7,9))],
 handy:[960-780,40-15,24*(40-15),1000-24*15,1000,780],sneaker:[12*15-150,189,180,150-15]};
const TAB={spiel:[0,1,2,3].map(k=>bin(20,.1,k)),korb:[7,8,9,10].map(k=>bin(10,.7,k))};
const de=x=>String(x).replace('.',',');

(async()=>{
 const b=await chromium.launch();
 await Promise.all([['Desktop',{width:1366,height:850}],['Handy',{width:390,height:844}],['klein',{width:340,height:640}]].map(async([name,groesse])=>{
  const ctx=await b.newContext({viewport:groesse,permissions:['clipboard-read','clipboard-write'],hasTouch:name!=='Desktop'});
  const p=await ctx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()!=='log')errs.push(m.text())});
  await p.goto('file://'+dir+'/index.html');
  const stelle=(id,v)=>p.locator('.paar label:has(input[name="'+id+'"][value="'+v+'"])').click();
  for(const [fach,ks] of [['mathe',['spiel','korb']],['wirtschaft',['handy','sneaker']]]){
   if(!await p.locator('input[name=fach][value='+fach+']').isChecked())await stelle('fach',fach);
   for(const k of ks){
    if(!await p.locator('input[name=kontext][value='+k+']').isChecked())await stelle('kontext',k);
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
  // Mitnehmen: Auftrag und Schritte passen immer zur gewählten KI.
  for(const [knopf,ki,andere,wort] of [['#kiWechsel','ChatGPT','Claude','@Sites'],['input[name=ki][value=claude]','Claude','ChatGPT','Artefakt']]){
   await p.locator(knopf).evaluate(e=>e.click());
   const a=await auftrag(),s=await p.locator('#mitnehmen').textContent();
   ok(a.includes(wort)&&!a.includes(ki==='Claude'?'@Sites':'Artefakt'),name+' Auftrag für '+ki);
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
  await p.locator('#mitnehmen a[href="beispiel-deutsch.html"]').click();await p.waitForLoadState();ok((await p.title()).includes('Beleg')&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' Beispielstunde öffnet sich');
  ok(!errs.length,name+' Konsole: '+errs.join(' | '));
  await ctx.close();
 }));
 if(bilder){
  const foto=async(datei,groesse,tun,ganz)=>{
   const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/index.html');
   if(tun)await tun(p,(id,v)=>p.locator('.paar label:has(input[name="'+id+'"][value="'+v+'"])').click());
   await p.waitForTimeout(3000);await p.screenshot({path:dir+'/ansichten/'+datei,fullPage:!!ganz});await p.close()};
  const fotos=[],D={width:1366,height:850},H={width:390,height:844};
  fotos.push(foto('01-start.png',D));
  fotos.push(foto('02-wirtschaft-mehr-hilfe.png',D,async(p,s)=>{await s('fach','wirtschaft');await s('zeit','90');await s('hilfe','viel');await p.locator('#zahl').fill('180');await p.locator('#pruefen').click();await p.locator('#mehrHilfe').click()},true));
  fotos.push(foto('03-handy.png',H));
  fotos.push(foto('04-handy-doppelstunde.png',H,async(p,s)=>{await s('zeit','90')}));
  fotos.push(foto('05-handy-aufgabe.png',H,async(p,s)=>{await s('kontext','korb')}));
  const teil=(datei,groesse,ki)=>(async()=>{const p=await b.newPage({viewport:groesse,deviceScaleFactor:2});await p.goto('file://'+dir+'/index.html');await p.locator('input[name=ki][value='+ki+']').evaluate(e=>e.click());await p.waitForTimeout(500);await p.addStyleTag({content:'.pult{display:none}'});await p.locator('#mitnehmen').screenshot({path:dir+'/ansichten/'+datei});await p.close()})();
  fotos.push(teil('06-mitnehmen-claude.png',D,'claude'),teil('07-mitnehmen-handy-chatgpt.png',H,'chatgpt'));
  await Promise.all(fotos);
 }
 await b.close();
 console.log(checks+' Prüfungen, '+fails+' Fehler');process.exit(fails?1:0)
})();
