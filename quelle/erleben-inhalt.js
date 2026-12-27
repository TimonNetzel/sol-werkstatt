// Quelle der Zahlen: Roediger und Karpicke 2006, Psychological Science 17, Seite 249 bis 255, Experiment 1.
const M_STUDIE={art:'text',titel:'So lief die Studie',text:'Studierende lasen kurze Sachtexte. Danach gab es zwei Wege. Einen Text lasen sie **noch einmal**. Bei einem anderen Text schrieben sie **aus dem Kopf** auf, was sie noch wussten. Lösungen bekamen sie nicht. Später prüfte ein Test, wie viel sie behalten hatten.'};
const M_TABELLE={art:'tabelle',titel:'So viel wussten sie noch',kopf:['Test nach','noch einmal gelesen','aus dem Kopf aufgeschrieben'],zeilen:[['5 Minuten','81 %','75 %'],['2 Tagen','54 %','68 %'],['1 Woche','42 %','56 %']]};
const M_QUELLE={art:'text',text:'Echte Studie: Roediger und Karpicke, 2006, Psychological Science.'};
const INHALT={
 kennung:'sol-erleben',
 titel:'Noch einmal lesen?',
 fach:'Lernen lernen',gruppe:'Kurzstunde',zeit:10,
 fuerDich:'Lukas gibt Mia einen Lerntipp. Du prüfst ihn mit Zahlen aus einer echten Studie.',
 ziel:'Die Schüler beurteilen einen Lerntipp mit den Zahlen einer Studie.',
 indikatoren:[
  {text:'Die Schüler lesen passende Werte aus einer Tabelle ab.',erkennbar:'Sie nennen Werte aus der Zeile, die zu Mias Test gehört.'},
  {text:'Sie erkennen, dass das Ergebnis vom Zeitpunkt abhängt.',erkennbar:'Sie unterscheiden, was nach 5 Minuten und was nach einer Woche gilt.'},
  {text:'Sie begründen einen Rat mit einem Wert.',erkennbar:'Ihr Rat enthält eine Zahl und den Zeitpunkt.'}
 ],
 denkfehler:'Was kurz nach dem Lernen klappt, gilt schon als dauerhaft gelernt.',
 phasen:[
  {name:'Auftakt',min:2,schueler:'Lies den Tipp. Stimme ab. Notiere eine eigene Frage.',lehrkraft:'Abstimmung per Handzeichen. Noch nichts auflösen.',material:'App'},
  {name:'Selbstcheck',min:2,schueler:'Schätze dich ein und löse zwei kurze Aufgaben.',lehrkraft:'Ruhe für die Einzelarbeit. Danach zur Wegwahl rufen.',material:'App'},
  {name:'Lernweg',min:4,schueler:'Wähle deinen Weg. Prüfe den Tipp mit der Studie. Schreibe Mia einen Rat.',lehrkraft:'Weg A zuerst besuchen. Den Rat zu zweit vergleichen lassen.',material:'App, Tabelle der Studie'},
  {name:'Sicherung',min:2,schueler:'Löse allein eine neue Aufgabe.',lehrkraft:'Nicht mehr helfen. Zwei Begründungen vorlesen lassen.',material:'App'}
 ],
 zeitnot:['Zuerst entfällt die eigene Frage im Auftakt.','Danach entfällt der Vergleich zu zweit.','Der Abschluss bleibt.'],
 wege:[
  {id:'A',name:'Weg A',fuer:'Schritt für Schritt durch die Tabelle.'},
  {id:'B',name:'Weg B',fuer:'Du wertest die Tabelle selbst aus.'}
 ],
 stationen:[
  {id:'auftakt',phase:0,name:'Auftakt',schritte:[
   {titel:'Ein Tipp in der Pause',text:'Mia schreibt in einer Woche einen Test. Lukas gibt ihr einen Tipp.',
    material:[{art:'zitat',wer:'Lukas',text:'„Lies den Text einfach noch einmal. So behältst du am meisten.“'}],
    teile:[
     {art:'abstimmung',frage:'Hat Lukas recht?',optionen:['Ja','Nein','Weiß nicht']},
     {art:'text',frage:'Was müsstest du wissen, um das zu entscheiden?',zeilen:2}],
    indikator:2,loesung:'Zum Beispiel: Womit vergleicht Lukas das Lesen? Wann hat jemand das Wissen geprüft?'}
  ]},
  {id:'selbstcheck',phase:1,name:'Selbstcheck',check:true,schritte:[
   {titel:'Zahlen lesen',indikator:1,
    material:[{art:'karte',kopf:'Mias Vokabeln',text:'So viele von 20 Vokabeln wusste Mia noch.',werte:[['Montag','20'],['Freitag','15']]},{art:'text',text:'Diese Zahlen sind erfunden.'}],
    teile:[{art:'auswahl',frage:'Was zeigen die Zahlen?',optionen:[
     {text:'Mia lernt zu wenig.',hinweis:'Über ihre Lernzeit steht hier nichts.'},
     {text:'Mia hat bis Freitag fünf Vokabeln vergessen.',richtig:true},
     {text:'Am nächsten Montag weiß Mia noch zehn.',hinweis:'Für diesen Tag gibt es keine Zahl.'}]}],
    loesung:'20 minus 15 ergibt 5. Mehr zeigen die Zahlen nicht.'},
   {titel:'Fair verglichen?',indikator:2,
    material:[{art:'tabelle',titel:'Zwei Arten zu lernen (Zahlen erfunden)',kopf:['Lernweg','Test','behalten'],zeilen:[['Karteikarten','nach 5 Minuten','18 von 20'],['Lernplakat','nach 1 Woche','12 von 20']]}],
    teile:[{art:'auswahl',frage:'Welcher Lernweg ist besser?',optionen:[
     {text:'Karteikarten',hinweis:'Die Tests lagen zu verschiedenen Zeiten.'},
     {text:'Lernplakat',hinweis:'Auch dafür fehlt ein Vergleich zur gleichen Zeit.'},
     {text:'Das lässt sich so nicht sagen.',richtig:true}]}],
    loesung:'Der eine Test kam nach 5 Minuten, der andere nach einer Woche. Das ist kein fairer Vergleich.'}
  ]},
  {id:'weg-a',phase:2,weg:'A',name:'Tabelle lesen',schritte:[
   {titel:'Mias Test ist in einer Woche',indikator:1,
    material:[M_STUDIE,M_TABELLE,M_QUELLE],
    teile:[
     {art:'zahl',frage:'Wie viel wussten sie dann noch nach dem zweiten Lesen?',wert:42,toleranz:0,einheit:'%',fehler:[[81,'81 % gilt nach 5 Minuten. Wann ist Mias Test?'],[54,'54 % gilt nach 2 Tagen. Wann ist Mias Test?'],[56,'Die Zeile stimmt. Diese Zahl gehört aber zum Aufschreiben.']]},
     {art:'zahl',frage:'Und wie viel nach dem Aufschreiben aus dem Kopf?',wert:56,toleranz:0,einheit:'%',fehler:[[75,'75 % gilt nach 5 Minuten. Suche die Zeile für Mias Test.'],[68,'68 % gilt nach 2 Tagen. Suche die Zeile für Mias Test.'],[42,'Die Zeile stimmt. Diese Zahl gehört aber zum Lesen.']]}],
    hilfe:['Welche Zeile passt zu Mias Test?','Lies nur die letzte Zeile der Tabelle.','Ein Beispiel mit einer anderen Zeile: Nach 2 Tagen sind es 54 % und 68 %.'],
    loesung:'Nach einer Woche sind es 42 % nach dem Lesen und 56 % nach dem Aufschreiben.'},
   {titel:'Was übersieht Lukas?',indikator:2,denkfehler:true,
    material:[{art:'zitat',wer:'Lukas',text:'„81 ist mehr als 75. Also gewinnt das Lesen.“'},M_TABELLE],
    teile:[{art:'auswahl',frage:'Was antwortest du ihm?',optionen:[
     {text:'„Stimmt. Damit ist alles klar.“',hinweis:'Das gilt nach 5 Minuten. Vergleiche auch die beiden anderen Zeilen.'},
     {text:'„Das gilt nur kurz nach dem Lernen.“',richtig:true},
     {text:'„Nach einer Woche ist sowieso alles weg.“',hinweis:'Schau in die letzte Zeile. Dort stehen noch 42 % und 56 %.'}]}],
    hilfe:['Aus welcher Zeile stammen die beiden Zahlen?','Vergleiche in jeder Zeile, welche Zahl größer ist.','Ein ähnlicher Fall: Nach 10 Metern führt ein Läufer. Das Rennen geht aber über 100 Meter.'],
    loesung:'Nach 5 Minuten liegt das Lesen vorn. Nach 2 Tagen und nach einer Woche liegt das Aufschreiben vorn.'}
  ]},
  {id:'weg-b',phase:2,weg:'B',name:'Selbst auswerten',schritte:[
   {titel:'Was belegt die Studie?',indikator:[1,2],denkfehler:true,
    material:[M_STUDIE,M_TABELLE,M_QUELLE],
    teile:[{art:'auswahl',mehrere:true,frage:'Welche Aussagen belegt die Tabelle?',optionen:[
     {text:'Nach 5 Minuten liegt das nochmalige Lesen vorn.',richtig:true},
     {text:'Wer nach 5 Minuten vorn liegt, liegt auch später vorn.',hinweis:'Vergleiche die erste Zeile mit der letzten. Bleibt der Vorsprung?'},
     {text:'Nach einer Woche liegt das Aufschreiben vorn.',richtig:true},
     {text:'Das gilt für jedes Alter und jedes Fach.',hinweis:'Lies noch einmal, wen die Studie geprüft hat und womit.'}]}],
    hilfe:['Vergleiche in jeder Zeile, welche Zahl größer ist.'],
    loesung:'Nach 5 Minuten steht es 81 zu 75 für das Lesen. Nach einer Woche steht es 56 zu 42 für das Aufschreiben. Geprüft wurden nur Studierende mit kurzen Sachtexten.'}
  ]},
  {id:'rat',phase:2,name:'Dein Rat',min:2,schritte:[
   {titel:'Dein Rat an Mia',text:'Wie soll Mia für den Test in einer Woche lernen? Nenne eine Zahl als Beleg.',indikator:3,
    material:[M_TABELLE],
    teile:[{art:'text',merk:true,frage:'Mein Rat',anfang:'Mia, nach einer Woche …',zeilen:3}],
    hilfe:['Welche Zeile der Tabelle passt zu Mias Test?'],
    loesung:'Mia, nach einer Woche wussten die Studierenden noch 56 %, wenn sie aus dem Kopf aufgeschrieben hatten. Nach nochmaligem Lesen waren es 42 %. Klapp den Text zu und schreib auf, was du noch weißt.'}
  ]},
  {id:'abschluss',phase:3,name:'Abschluss',min:2,abschluss:true,schritte:[
   {titel:'Welcher Akku?',text:'Arbeite allein. Du hast einen Versuch.',indikator:[1,2,3],
    material:[{art:'karte',stil:'werbung',kopf:'Werbung für Handy A',text:'Jonas will sein neues Handy zwei Jahre lang nutzen.',urteil:'„Unser Akku hält länger als der von Handy B.“'},
     {art:'tabelle',titel:'So lange hält eine Ladung (Zahlen erfunden)',kopf:['Alter','Handy A','Handy B'],zeilen:[['neu','30 Stunden','26 Stunden'],['nach 1 Jahr','21 Stunden','23 Stunden'],['nach 2 Jahren','14 Stunden','20 Stunden']]}],
    teile:[
     {art:'auswahl',frage:'Stimmt die Werbung?',optionen:[
      {text:'Ja, 30 Stunden sind mehr als 26.',hinweis:'Das gilt nur für ein neues Handy.'},
      {text:'Nur solange das Handy neu ist.',richtig:true},
      {text:'Nein, Handy B hält immer länger.',hinweis:'Neu hält Handy A länger.'}]},
     {art:'text',frage:'Was rätst du Jonas? Nenne eine Zahl.',zeilen:2}],
    loesung:'Neu hält Handy A länger. Nach zwei Jahren hält Handy B 20 statt 14 Stunden. Für Jonas passt Handy B besser.'}
  ]}
 ],
 woerter:[['Studie','Eine geplante Untersuchung. Sie prüft eine Frage mit Daten.'],['aus dem Kopf','Du schreibst auf, was du noch weißt. Der Text bleibt dabei zu.']],
 zusatz:{lernblatt:true,lehrkraft:true},
 aussehen:{karte:'berge',haupt:'#16233a',akzent:'#c2410c'}
};
