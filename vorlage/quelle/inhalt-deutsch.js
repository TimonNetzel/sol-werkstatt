const INHALT={
 kennung:'beispiel-deutsch-belege',
 titel:'Trägt der Beleg?',
 fach:'Deutsch',gruppe:'Klasse 11',zeit:45,
 fuerDich:'Ein Kommentar will dich überzeugen. Danach erkennst du, ob seine Belege halten, was sie versprechen.',
 ziel:'Die Schüler beurteilen, ob ein Beleg die These eines Kommentars trägt.',
 indikatoren:[
  {text:'Die Schüler unterscheiden These und Beleg im Text.',erkennbar:'Sie markieren den Satz mit der These und mindestens einen Satz mit einem Beleg.'},
  {text:'Sie vergleichen ein gekürztes Zitat mit dem Original.',erkennbar:'Sie nennen die Worte, die im Kommentar fehlen.'},
  {text:'Sie begründen ihr Urteil mit einer Textstelle.',erkennbar:'Ihr Urteil enthält ein wörtliches Zitat aus dem Material.'}
 ],
 denkfehler:'Ein wörtliches Zitat gilt schon als Beweis.',
 phasen:[
  {name:'Auftakt',min:7,schueler:'Lies den Kommentar. Stimme ab. Formuliert zu zweit zwei eigene Fragen.',lehrkraft:'Abstimmung per Handzeichen. Zwei Fragen sammeln. Noch nichts auflösen.',material:'Kommentar in der App'},
  {name:'Selbstcheck',min:5,schueler:'Schätze dich ein und löse drei kurze Aufgaben.',lehrkraft:'Ruhe für die Einzelarbeit. Bei Minute 12 zur Wegwahl rufen.',material:'App'},
  {name:'Lernweg',min:23,schueler:'Wähle deinen Weg. Prüfe die Belege. Erkläre dein Urteil deinem Partner.',lehrkraft:'Weg A zuerst besuchen. Bei Minute 28 den Partneraustausch ansagen.',material:'App, Original der Aussage'},
  {name:'Sicherung',min:10,schueler:'Schreibe deinen Merkkasten. Löse zum Schluss allein eine neue Aufgabe.',lehrkraft:'Zwei Urteile im Plenum vergleichen. Bei Minute 41 den Abschluss starten. Nicht mehr helfen.',material:'App oder Lernblatt'}
 ],
 zeitnot:['Zuerst fällt der dritte Schritt im Lernweg weg.','Danach entfällt der Vergleich im Plenum.','Der Abschluss bleibt.'],
 wege:[
  {id:'A',name:'Weg A',fuer:'Schritt für Schritt mit kurzen Aufgaben.'},
  {id:'B',name:'Weg B',fuer:'Du vergleichst selbst und bekommst wenig Anleitung.'},
  {id:'C',name:'Weg C',fuer:'Du prüfst zwei Belege und wägst ab.'}
 ],
 stationen:[
  {id:'auftakt',phase:0,name:'Auftakt',schritte:[
   {titel:'Später zur Schule?',text:'Lies den Kommentar aus einer Schülerzeitung. Stimme danach ab.',
    material:[
     {art:'text',titel:'Unterricht erst ab neun',text:'Unsere Schule sollte erst um neun Uhr beginnen. Viele sitzen in der ersten Stunde müde im Raum. In unserer Umfrage wünschen sich 18 von 24 Befragten einen späteren Start. Auch Schulleiterin Kaya sagt: „Ein späterer Beginn hilft den Schülern.“ Wer ausgeschlafen ist, passt besser auf.'},
     {art:'zitat',wer:'Jonas',text:'„Zahlen und ein Zitat der Schulleiterin. Damit ist die Sache bewiesen.“'},
     {art:'text',text:'Kommentar, Umfrage und Personen sind erfunden.'}],
    teile:[
     {art:'abstimmung',frage:'Hat Jonas recht?',optionen:['Ja','Nein','Weiß nicht']},
     {art:'text',frage:'Welche zwei Fragen habt ihr an den Kommentar?',anfang:'Wir wollen wissen, ob …',zeilen:3}],
    indikator:3,loesung:'Zum Beispiel: Wen hat die Zeitung befragt? Was hat die Schulleiterin genau gesagt?'}
  ]},
  {id:'selbstcheck',phase:1,name:'Selbstcheck',check:true,schritte:[
   {titel:'These finden',indikator:1,
    teile:[{art:'auswahl',frage:'Welcher Satz ist die These des Kommentars?',optionen:[
     {text:'Unsere Schule sollte erst um neun Uhr beginnen.',richtig:true},
     {text:'18 von 24 Befragten wünschen sich einen späteren Start.',hinweis:'Das lässt sich nachprüfen. Es soll die These stützen.'},
     {text:'Viele sitzen in der ersten Stunde müde im Raum.',hinweis:'Das ist eine Begründung. Was fordert der Kommentar?'}]}],
    loesung:'Die These ist die Forderung: Die Schule soll erst um neun Uhr beginnen.'},
   {titel:'These oder Beleg?',indikator:1,
    teile:[{art:'zuordnen',frage:'Ordne jeden Satz zu.',ziele:['These','Beleg'],karten:[
     {text:'Die Mensa sollte jeden Tag Suppe anbieten.',ziel:0,hinweis:'Hier fordert jemand etwas. Lässt sich das nachprüfen?'},
     {text:'Im November kauften 40 Schüler die Suppe.',ziel:1,hinweis:'Diese Zahl lässt sich nachprüfen.'}]}],
    loesung:'„sollte“ zeigt die Forderung. Die Zahl der Verkäufe lässt sich nachprüfen.'},
   {titel:'Gekürztes Zitat',indikator:2,
    material:[{art:'zitat',wer:'Original',text:'„Das Buch ist spannend, aber hundert Seiten zu lang.“'},{art:'zitat',wer:'Werbung',text:'„Das Buch ist spannend.“'}],
    teile:[{art:'auswahl',frage:'Was verschweigt die Werbung?',optionen:[
     {text:'Das Lob',hinweis:'Das Lob steht auch in der Werbung.'},{text:'Die Kritik an der Länge',richtig:true},{text:'Nichts',hinweis:'Lies das Original bis zum Ende.'}]}],
    loesung:'Es fehlt „aber hundert Seiten zu lang“.'}
  ]},
  {id:'weg-a',phase:2,weg:'A',name:'Zitat prüfen',schritte:[
   {titel:'Belege finden',indikator:1,
    teile:[{art:'antippen',frage:'Welche zwei Sätze sind Belege?',saetze:[
     {text:'Unsere Schule sollte erst um neun Uhr beginnen.',hinweis:'Das ist die These. Suche Sätze, die sie stützen und sich nachprüfen lassen.'},
     {text:'Viele sitzen in der ersten Stunde müde im Raum.',hinweis:'„Viele“ ist ungenau. Suche eine Zahl oder eine Quelle.'},
     {text:'In unserer Umfrage wünschen sich 18 von 24 Befragten einen späteren Start.',richtig:true},
     {text:'Auch Schulleiterin Kaya sagt: „Ein späterer Beginn hilft den Schülern.“',richtig:true}],
     fehlt:'Dieser Satz passt. Suche noch einen zweiten Beleg.'}],
    hilfe:['Welche Sätze kannst du nachprüfen?','Suche eine Zahl und eine Person, die etwas gesagt hat.','Ein ähnlicher Fall: „40 Schüler kauften die Suppe“ ist ein Beleg. „Suppe ist gesund“ ist keiner.'],
    loesung:'Die Umfrage und die Aussage der Schulleiterin lassen sich nachprüfen.'},
   {titel:'Zitat und Original',indikator:2,denkfehler:true,
    material:[{art:'zitat',wer:'Im Kommentar',text:'„Ein späterer Beginn hilft den Schülern.“'},{art:'zitat',wer:'Original von Schulleiterin Kaya',text:'„Ein späterer Beginn hilft den Schülern nur, wenn die Busse später fahren. Das tun sie im Moment nicht.“'}],
    teile:[{art:'auswahl',frage:'Was sagt die Schulleiterin wirklich?',optionen:[
     {text:'Sie ist für den späteren Beginn. Das Zitat ist ja wörtlich.',hinweis:'Die Worte stimmen. Lies aber, was nach „hilft den Schülern“ kommt.'},
     {text:'Sie nennt eine Bedingung, die noch nicht erfüllt ist.',richtig:true},
     {text:'Sie ist immer gegen einen späteren Beginn.',hinweis:'Mit späteren Bussen wäre sie dafür.'}]}],
    hilfe:['Vergleiche beide Zitate Wort für Wort.','Im Kommentar fehlt alles ab „nur, wenn“.','Ein ähnlicher Fall: „Ich komme, wenn ich gesund bin“ heißt nicht „Ich komme“.'],
    loesung:'Das Zitat ist wörtlich, aber gekürzt. Die Bedingung mit den Bussen fehlt.'},
   {titel:'Dein Urteil',indikator:3,text:'Trägt das Zitat die These? Begründe mit einer Textstelle.',
    teile:[{art:'text',frage:'Mein Urteil',anfang:'Das Zitat trägt die These …, denn im Original steht …',zeilen:3}],
    hilfe:['Schreibe zuerst dein Urteil. Danach kommt der Grund.'],
    loesung:'Das Zitat trägt die These nicht. Im Original steht „nur, wenn die Busse später fahren“.'}
  ]},
  {id:'weg-b',phase:2,weg:'B',name:'Selbst vergleichen',schritte:[
   {titel:'Welcher Beleg?',indikator:1,
    teile:[{art:'zuordnen',frage:'Ordne jeden Satz zu.',ziele:['These','Begründung','Beleg'],karten:[
     {text:'Unsere Schule sollte erst um neun Uhr beginnen.',ziel:0,hinweis:'Der Satz fordert etwas.'},
     {text:'Wer ausgeschlafen ist, passt besser auf.',ziel:1,hinweis:'Der Satz nennt einen Grund, aber keine Quelle.'},
     {text:'18 von 24 Befragten wünschen sich einen späteren Start.',ziel:2,hinweis:'Diese Zahl lässt sich nachprüfen.'}]}],
    hilfe:['Was fordert jemand? Was lässt sich nachprüfen?'],
    loesung:'Die Forderung ist die These. Die Umfrage ist der Beleg.'},
   {titel:'Was fehlt?',indikator:2,denkfehler:true,
    material:[{art:'zitat',wer:'Im Kommentar',text:'„Ein späterer Beginn hilft den Schülern.“'},{art:'zitat',wer:'Original von Schulleiterin Kaya',text:'„Ein späterer Beginn hilft den Schülern nur, wenn die Busse später fahren. Das tun sie im Moment nicht.“'}],
    teile:[{art:'text',frage:'Welche Worte fehlen im Kommentar? Wie ändern sie die Aussage?',zeilen:3}],
    hilfe:['Vergleiche beide Zitate Wort für Wort.'],
    loesung:'Es fehlt „nur, wenn die Busse später fahren“. Aus einer Bedingung wird eine klare Zustimmung.'},
   {titel:'Dein Urteil',indikator:3,text:'Trägt das Zitat die These? Begründe mit einer Textstelle.',
    teile:[{art:'text',frage:'Mein Urteil',zeilen:3}],
    hilfe:['Baue ein wörtliches Zitat in deinen Satz ein.'],
    loesung:'Das Zitat trägt die These nicht. Im Original steht „nur, wenn die Busse später fahren“.'}
  ]},
  {id:'weg-c',phase:2,weg:'C',name:'Belege abwägen',schritte:[
   {titel:'Zwei Belege',indikator:2,denkfehler:true,
    material:[{art:'zitat',wer:'Original von Schulleiterin Kaya',text:'„Ein späterer Beginn hilft den Schülern nur, wenn die Busse später fahren. Das tun sie im Moment nicht.“'},{art:'tabelle',titel:'So lief die Umfrage',kopf:['Frage','Antwort'],zeilen:[['Wie viele Schüler hat die Schule?','600'],['Wie viele wurden befragt?','24'],['Wer wurde befragt?','nur Schüler mit langem Schulweg']]}],
    teile:[{art:'auswahl',mehrere:true,frage:'Welche Einwände stimmen?',optionen:[
     {text:'Im Zitat fehlt eine Bedingung.',richtig:true},
     {text:'Das Zitat ist erfunden.',hinweis:'Die Worte stehen so im Original. Was fehlt?'},
     {text:'Die Befragten stehen nicht für alle Schüler.',richtig:true},
     {text:'18 von 24 ist weniger als die Hälfte.',hinweis:'Die Hälfte von 24 ist 12.'}]}],
    hilfe:['Prüfe jeden Beleg für sich. Was erfährst du im Kommentar nicht?'],
    loesung:'Dem Zitat fehlt die Bedingung. Die Umfrage befragte nur Schüler mit langem Schulweg.'},
   {titel:'These und Reichweite',indikator:1,
    teile:[{art:'auswahl',frage:'Welche These tragen die beiden Belege?',optionen:[
     {text:'Unsere Schule sollte erst um neun Uhr beginnen.',hinweis:'Dafür müssten die Befragten für alle stehen.'},
     {text:'Einige Schüler mit langem Schulweg wünschen sich einen späteren Beginn.',richtig:true},
     {text:'Die Schulleiterin plant den Beginn um neun Uhr.',hinweis:'Von einem Plan steht nichts im Original.'}]}],
    hilfe:['Wen genau hat die Zeitung befragt?'],
    loesung:'Die Belege tragen nur eine engere These über die Befragten.'},
   {titel:'Dein Urteil',indikator:3,text:'Welcher Beleg ist schwächer? Begründe mit einer Textstelle.',
    teile:[{art:'text',frage:'Mein Urteil',zeilen:4}],
    hilfe:['Nenne für beide Belege, was fehlt. Entscheide danach.'],
    loesung:'Beide Urteile sind möglich. Entscheidend ist ein Zitat, zum Beispiel „nur Schüler mit langem Schulweg“.'}
  ]},
  {id:'merkkasten',phase:3,name:'Merkkasten',min:6,schritte:[
   {titel:'Dein Merkkasten',text:'Vergleicht eure Urteile zu zweit. Schreibe dann allein.',indikator:3,
    teile:[{art:'text',merk:true,frage:'So prüfe ich einen Beleg',zeilen:4}],
    loesung:'Ich lese das Original, suche fehlende Worte und frage, für wen der Beleg gilt.'}
  ]},
  {id:'abschluss',phase:3,name:'Abschluss',min:4,abschluss:true,schritte:[
   {titel:'Ein neuer Beleg',text:'Arbeite allein. Du hast einen Versuch.',indikator:3,
    material:[{art:'text',titel:'Aus einem Kommentar',text:'Handys gehören in jede Unterrichtsstunde. Auch Lehrer Brandt sagt: „Handys helfen beim Lernen.“'},{art:'zitat',wer:'Original von Lehrer Brandt',text:'„Handys helfen beim Lernen, solange ich die Aufgabe vorgebe. Sonst lenken sie ab.“'}],
    teile:[
     {art:'auswahl',frage:'Trägt das Zitat die These?',optionen:[
      {text:'Ja, es ist wörtlich.',hinweis:'Die Worte stimmen, aber ein Teil fehlt.'},
      {text:'Nein, eine Einschränkung fehlt.',richtig:true},
      {text:'Nein, Lehrer Brandt ist gegen Handys.',hinweis:'Er sieht auch einen Nutzen.'}]},
     {art:'text',frage:'Begründe mit einer Textstelle.',zeilen:2}],
    loesung:'Das Zitat trägt die These nicht. Im Original steht „solange ich die Aufgabe vorgebe“.'}
  ]}
 ],
 woerter:[['These','Die Behauptung, von der ein Text überzeugen will.'],['Beleg','Etwas Nachprüfbares, das eine These stützt, zum Beispiel eine Zahl oder ein Zitat.'],['tragen','Ein Beleg trägt eine These, wenn sie aus ihm folgt.']],
 zusatz:{lernblatt:true,lehrkraft:true},
 aussehen:{karte:'wald',haupt:'#16233a',akzent:'#c2410c'}
};
