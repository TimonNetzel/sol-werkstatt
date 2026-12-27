const INHALT={
 kennung:'beispiel-mathe-prozente',
 titel:'Erst teurer, dann billiger',
 fach:'Mathematik',gruppe:'Klasse 11',zeit:45,
 fuerDich:'Ein Laden erhöht den Preis und gibt danach Rabatt. Danach weißt du, wie du solche Angebote prüfst.',
 ziel:'Die Schüler beurteilen, ob sich zwei prozentuale Änderungen aufheben.',
 indikatoren:[
  {text:'Die Schüler berechnen einen Preis nach zwei Änderungen.',erkennbar:'Sie rechnen den zweiten Schritt mit dem neuen Preis.'},
  {text:'Sie begründen ihr Urteil mit dem Grundwert.',erkennbar:'Sie sagen, wovon man die zweiten Prozente nimmt.'}
 ],
 denkfehler:'Plus 20 % und minus 20 % ergeben zusammen null.',
 phasen:[
  {name:'Auftakt',min:7,schueler:'Lies das Angebot. Stimme ab. Formuliert zu zweit zwei eigene Fragen.',lehrkraft:'Abstimmung per Handzeichen. Fragen sammeln. Den Preis nicht nennen.',material:'Angebot in der App'},
  {name:'Selbstcheck',min:5,schueler:'Schätze dich ein und löse drei kurze Aufgaben.',lehrkraft:'Ruhe für die Einzelarbeit. Bei Minute 12 zur Wegwahl rufen.',material:'App, Taschenrechner'},
  {name:'Lernweg',min:23,schueler:'Wähle deinen Weg. Prüfe das Angebot. Erkläre es deinem Partner.',lehrkraft:'Nach dem Grundwert fragen. Bei Minute 28 den Partneraustausch ansagen.',material:'App, Taschenrechner'},
  {name:'Sicherung',min:10,schueler:'Schreibe deinen Merkkasten. Löse zum Schluss allein eine neue Aufgabe.',lehrkraft:'Beide Rechenwege nebeneinander anschreiben. Bei Minute 41 den Abschluss starten.',material:'App oder Lernblatt'}
 ],
 zeitnot:['Zuerst entfällt der zweite Rechenweg im Plenum.','Danach wird der Partneraustausch kürzer.','Der Abschluss bleibt.'],
 wege:[{id:'A',name:'Weg A',fuer:'Du rechnest beide Schritte einzeln.'},{id:'B',name:'Weg B',fuer:'Du rechnest mit Faktoren.'}],
 stationen:[
  {id:'auftakt',phase:0,name:'Auftakt',schritte:[
   {titel:'Das Angebot',text:'Mia sieht dieses Schild im Schaufenster. Stimme ab.',
    material:[{art:'karte',stil:'werbung',kopf:'Jacke im Angebot',text:'Letzte Woche haben wir den Preis um 20 % erhöht. Heute senken wir ihn um 20 %.',werte:[['Alter Preis','50 €'],['Rabatt heute','20 %']],urteil:'Du zahlst wieder den alten Preis.'},{art:'text',text:'Laden und Preise sind erfunden.'}],
    teile:[{art:'abstimmung',frage:'Stimmt das Schild?',optionen:['Ja','Nein','Weiß nicht']},{art:'text',frage:'Schreibt zwei eigene Fragen auf.',zeilen:3}],
    indikator:2,loesung:'Zum Beispiel: Wie teuer war die Jacke nach der Erhöhung? Wovon nimmt der Laden die 20 % Rabatt?'}
  ]},
  {id:'selbstcheck',phase:1,name:'Selbstcheck',check:true,schritte:[
   {titel:'Prozentwert',indikator:1,teile:[{art:'zahl',frage:'Wie viel Euro sind 20 % von 50 €?',wert:10,toleranz:.001,einheit:'€',fehler:[[60,'Das ist der neue Preis nach der Erhöhung.'],[2.5,'Du hast 50 durch 20 geteilt.']]}],loesung:'$0,2 \\cdot 50 = 10$. Das sind 10 €.'},
   {titel:'Erhöhen',indikator:1,teile:[{art:'auswahl',frage:'Mit welchem Faktor erhöhst du um 20 %?',optionen:[{text:'$0,2$',hinweis:'Damit berechnest du nur die 20 %.'},{text:'$1,2$',richtig:true},{text:'$20$',hinweis:'Das wäre das Zwanzigfache.'}]}],loesung:'$1 + \\frac{20}{100} = 1,2$'},
   {titel:'Senken',indikator:1,teile:[{art:'zahl',frage:'Mit welchem Faktor senkst du um 20 %?',wert:.8,toleranz:.0001,fehler:[[.2,'Damit bleiben nur 20 % übrig.'],[1.2,'Damit erhöhst du.']]}],loesung:'$1 - \\frac{20}{100} = 0,8$'}
  ]},
  {id:'weg-a',phase:2,weg:'A',name:'Schritt für Schritt',schritte:[
   {titel:'Nach der Erhöhung',indikator:1,text:'Die Jacke kostet 50 €. Der Laden erhöht um 20 %.',
    teile:[{art:'zahl',frage:'Wie viel kostet sie jetzt?',wert:60,toleranz:.001,einheit:'€',fehler:[[10,'Das ist nur die Erhöhung. Was kostet die Jacke insgesamt?'],[70,'Du hast 20 € addiert. Es sind aber 20 % von 50 €.']]}],
    hilfe:['Wie viel Euro sind 20 % von 50 €?','20 % von 50 € sind 10 €. Addiere sie zum alten Preis.','Ein ähnlicher Fall: 30 € plus 10 % sind $30 + 3 = 33$ Euro.'],loesung:'$50 + 10 = 60$. Die Jacke kostet 60 €.'},
   {titel:'Nach dem Rabatt',indikator:1,denkfehler:true,text:'Jetzt gibt es 20 % Rabatt auf den neuen Preis.',
    teile:[{art:'zahl',frage:'Wie viel zahlt Mia heute?',wert:48,toleranz:.001,einheit:'€',fehler:[[50,'Du hast 10 € abgezogen. Wovon nimmt der Laden heute die 20 %?'],[12,'Das ist der Rabatt. Was zahlt Mia?'],[40,'Du hast den Rabatt vom alten Preis abgezogen. Welcher Preis gilt vor dem Rabatt?']]}],
    hilfe:['Welcher Preis steht vor dem Rabatt auf dem Schild?','Berechne 20 % von 60 €.','Ein ähnlicher Fall: 33 € minus 10 % sind $33 - 3,30 = 29,70$ Euro.'],loesung:'$60 - 0,2 \\cdot 60 = 48$. Mia zahlt 48 €.'},
   {titel:'Dein Urteil',indikator:2,teile:[{art:'text',frage:'Stimmt das Schild? Begründe mit dem Grundwert.',anfang:'Das Schild stimmt …, denn die zweiten 20 % nimmt man von …',zeilen:3}],hilfe:['Vergleiche, wovon man die 20 % jeweils nimmt.'],loesung:'Das Schild stimmt nicht. Die zweiten 20 % nimmt man von 60 €, die ersten von 50 €.'}
  ]},
  {id:'weg-b',phase:2,weg:'B',name:'Mit Faktoren',schritte:[
   {titel:'Ein Faktor für alles',indikator:1,denkfehler:true,
    teile:[{art:'zahl',frage:'Mit welchem Faktor kommst du vom alten zum heutigen Preis?',wert:.96,toleranz:.0001,fehler:[[1,'Das wäre keine Änderung. Multipliziere beide Faktoren.'],[2,'Du hast die Faktoren addiert.'],[.8,'Das ist nur der Rabatt. Was geschah vorher?']]}],
    hilfe:['Jede Änderung ist ein Faktor.','Erhöhen heißt mal 1,2. Senken heißt mal 0,8.','Ein ähnlicher Fall: Plus 10 % und minus 10 % ergeben $1,1 \\cdot 0,9 = 0,99$.'],loesung:'$1,2 \\cdot 0,8 = 0,96$. Der heutige Preis ist 4 % niedriger als der alte.'},
   {titel:'Zurück zum alten Preis',indikator:1,
    teile:[{art:'zahl',frage:'Um wie viel Prozent müsste der Laden nach der Erhöhung senken, damit Mia 50 € zahlt? Runde auf eine Nachkommastelle.',wert:16.7,toleranz:.05,einheit:'%',fehler:[[20,'Mit 20 % landet Mia bei 48 €.'],[83.3,'So viel Prozent bleiben übrig. Wie viel fällt weg?']]}],
    hilfe:['Der Preis soll von 60 € auf 50 € fallen.','Teile die Senkung durch den Preis davor.','Ein ähnlicher Fall: Von 55 € auf 50 € sind es $\\frac{5}{55} \\approx 9,1$ Prozent.'],loesung:'$\\frac{10}{60} \\approx 0,167$. Das sind rund 16,7 %.'},
   {titel:'Dein Urteil',indikator:2,teile:[{art:'text',frage:'Stimmt das Schild? Begründe mit dem Grundwert.',zeilen:3}],hilfe:['Vergleiche, wovon man die 20 % jeweils nimmt.'],loesung:'Das Schild stimmt nicht. Die zweiten 20 % nimmt man von 60 €, die ersten von 50 €.'}
  ]},
  {id:'merkkasten',phase:3,name:'Merkkasten',min:6,schritte:[{titel:'Dein Merkkasten',text:'Vergleicht eure Urteile zu zweit. Schreibe dann allein.',indikator:2,teile:[{art:'text',merk:true,frage:'So prüfe ich zwei Änderungen nacheinander',zeilen:4}],loesung:'Ich nehme die zweiten Prozente vom neuen Preis. Oder ich multipliziere beide Faktoren.'}]},
  {id:'abschluss',phase:3,name:'Abschluss',min:4,abschluss:true,schritte:[
   {titel:'Ein neues Angebot',text:'Arbeite allein. Ein Rucksack kostet 80 €. Der Laden senkt den Preis um 25 % und erhöht ihn danach um 25 %.',indikator:1,
    teile:[{art:'zahl',frage:'Wie viel kostet er jetzt?',wert:75,toleranz:.001,einheit:'€',fehler:[[80,'Die zweiten 25 % nimmt man von 60 €.'],[60,'Das ist der Preis nach der Senkung.']]},{art:'text',frage:'Warum sind es nicht wieder 80 €?',zeilen:2}],
    loesung:'$80 \\cdot 0,75 \\cdot 1,25 = 75$. Die Erhöhung rechnet mit 60 € statt mit 80 €.'}
  ]}
 ],
 woerter:[['Grundwert','Der Betrag, von dem du die Prozente nimmst.'],['Faktor','Die Zahl, mit der du den alten Preis multiplizierst.']],
 zusatz:{lernblatt:true,lehrkraft:true},
 aussehen:{karte:'stadt',haupt:'#1d3557',akzent:'#b3261e'}
};
