// Zusatz der Werkstatt für „Erleben“. Hängt sich an die fertige Vorlage und ändert sie nicht.
// Nach der letzten Station liest die Lehrkraft, was sie gerade als Schüler erlebt hat.
function dahinter(){
 const tipp=I.stationen[0].schritte[0].teile[0].optionen[lies('auftakt.0').w[0]],v=vorschlag(),mein=WEGE.find(w=>w.id===S.weg);
 const weg=STATIONEN.find(s=>s.weg===S.weg),umweg=weg.schritte.findIndex((q,i)=>lies(schl(weg,i)).n>1),t=weg.schritte[0].teile[0],f=t.art==='zahl'?t.fehler[0]:null,o=f?null:t.optionen.find(x=>x.hinweis);
 const punkte=[
  ['Erst vermuten, dann prüfen',(tipp?'Dein Tipp am Anfang war „'+tipp+'“. ':'')+'Die App hat nicht verraten, ob Lukas recht hat. Das hast du selbst geprüft.'],
  ['Der Weg ist deine Wahl',v===mein?'Der Selbstcheck schlug '+v.name+' vor. Du bist ihn gegangen.':'Der Selbstcheck schlug '+v.name+' vor. Du hast '+mein.name+' gewählt.'],
  ['Hinweise passen zum Fehler',umweg>=0?'Bei „'+weg.schritte[umweg].titel+'“ hast du mehr als einen Versuch gebraucht. Der Hinweis griff deine Antwort auf.':f?'Wer '+f[0]+' eingibt, liest: „'+f[1]+'“':'Wer „'+o.text+'“ ankreuzt, liest: „'+o.hinweis+'“'],
  ['Eigene Worte zählen','Deinen Rat bewertet die App nicht. In der Klasse vergleichst du ihn mit deinem Partner.'],
  ['Zum Schluss allein','Die letzte Aufgabe prüft dasselbe Ziel an einem neuen Fall. Hilfe gibt es dort nicht.']
 ];
 return '<section class="blatt dahinter" id="dahinter"><h1>Das hast du gerade erlebt</h1><dl>'+punkte.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl><div class="knoepfe"><a class="haupt" href="index.html#umbauen">Jetzt selbst umbauen</a><a class="neben" href="#lehrkraft">Das sieht die Lehrkraft</a></div></section>'
}
function rahmen(){
 const lk=location.hash==='#lehrkraft';
 $('gast').textContent=lk?'So sieht es die Lehrkraft.':'Du bist jetzt Schüler.';
 if(!lk&&location.hash!=='#pruefung'&&sicht==='karte'&&S.weg&&!naechste())$('haupt').insertAdjacentHTML('afterbegin',dahinter())
}
const zeigeVorlage=zeige;
zeige=oben=>{zeigeVorlage(oben);rahmen()};
document.querySelector('header').insertAdjacentHTML('beforebegin','<div class="gast"><div><span id="gast"></span><a href="index.html">Zur Werkstatt</a></div></div>');
rahmen();
