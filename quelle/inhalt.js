// Alle Texte und Werte der Werkstatt. Die Steuerung steht in app.js.
// Formeln zwischen $…$ in Kurzschrift: * für mal, Komma als Dezimalzeichen.
// fehler: typische falsche Zahl und der Hinweis, der genau dazu passt.

const REGLER=[
 {id:'fach',name:'Fach',wahl:[['mathe','Mathe'],['wirtschaft','Wirtschaft']]},
 {id:'kontext',name:'Lebenswelt',wahl:null},
 {id:'hilfe',name:'Hilfe',wahl:[['wenig','wenig'],['viel','viel']]},
 {id:'zeit',name:'Zeit',wahl:[['45','45 min'],['90','90 min']]}
];

const KONTEXTE={mathe:[['spiel','Handyspiel'],['korb','Basketball']],wirtschaft:[['handy','Handy'],['sneaker','Sneaker']]};

const SAETZE={
 fach:{mathe:'Baue dieselbe Stunde für Mathematik. Die Schüler prüfen weiter eine Behauptung.',wirtschaft:'Baue dieselbe Stunde für Wirtschaft. Die Schüler prüfen weiter eine Behauptung.'},
 kontext:{spiel:'Viele in der Klasse spielen am Handy. Nimm ein Event als Beispiel.',korb:'Viele in der Klasse spielen Basketball. Nimm Freiwürfe als Beispiel.',handy:'Viele in der Klasse wollen ein neues Handy. Nimm eine Vertragswerbung.',sneaker:'Viele in der Klasse kaufen Sneaker online. Nimm eine Ratenzahlung.'},
 hilfe:{wenig:'Diese Klasse ist sicher. Ein einziger Denkanstoß genügt.',viel:'Einige brauchen mehr Hilfe. Gib drei Hilfestufen, Worterklärungen und einen Satzanfang dazu.'},
 zeit:{45:'Kürze auf eine Einzelstunde. Der gemeinsame Abschluss bleibt.',90:'Mach daraus eine Doppelstunde mit Training, Teamauftrag und Gegenprobe.'}
};

// Zeiten aus einer SOL-Lernwoche in Mathematik, dort in Stunde 1 und 2.
// allein: Text der Phase, wenn es keine Gegenprobe gibt. Dann prüft die Sicherung das Ziel.
const STUNDE=[
 {name:'Auftakt',min:7,text:'Lies die Behauptung. Stimme ab. Formuliert zu zweit zwei eigene Fragen.'},
 {name:'Selbstcheck',min:5,text:'Schätze dich ein und löse drei kurze Aufgaben. Danach bekommst du eine Empfehlung.'},
 {name:'Lernweg',min:23,text:'Wähle deinen Weg. Prüfe die Behauptung mit eigenen Belegen. Erkläre sie deinem Partner.'},
 {name:'Sicherung',min:10,text:'Vergleicht eure Antworten. Schreibe deinen Merkkasten selbst.',allein:'Vergleicht eure Antworten. Schreibe deinen Merkkasten selbst. Löse zum Schluss allein eine kurze neue Aufgabe.'}
];
const DOPPEL=[
 {name:'Training',min:28,text:'Wähle deinen Schwerpunkt. Übe an neuen Beispielen. Nimm Hilfe, wenn du sie brauchst.'},
 {name:'Teamauftrag',min:12,text:'Jeder übernimmt eine Rolle. Beurteilt gemeinsam eine neue Behauptung.'},
 {name:'Gegenprobe',min:5,text:'Löse eine neue Aufgabe allein und ohne Hilfe.'}
];

const BEISPIELE={
 spiel:{
  thema:'Binomialverteilung, mindestens k',einstieg:'die Statistik eines Handyspiels',
  szene:'Lukas zeigt Mia in der Pause sein Handyspiel. Ein neues Event startet.',
  karte:{kopf:'📱 Event-Statistik',ziel:'Sammle mindestens 2 seltene Gegenstände in 20 Ziehungen.',werte:[['Drop-Rate je Ziehung','10 %'],['Deine Chance','$P(X = 2) ≈ 28,5 %$']],urteil:'Das Ziel ist unwahrscheinlich.'},
  tabelle:['$k$','$P(X = k)$',[['0','0,1216'],['1','0,2702'],['2','0,2852'],['3','0,1901']]],
  frage:'Wie groß ist die Chance auf mindestens 2 seltene Gegenstände?',einheit:'%',wert:60.8,tol:0.15,
  fehler:[[28.5,'Das ist die Chance auf genau 2. Welche Anzahlen gehören noch zu „mindestens 2“?'],[39.2,'Du hast 0 und 1 addiert. Das ist das Gegenteil des Ziels. Was fehlt bis 100 %?'],[32.3,'Du hast auch die 2 abgezogen. Erreicht Lukas mit genau 2 Gegenständen sein Ziel?'],[87.8,'Du hast nur die 0 abgezogen. Reicht ein einziger Gegenstand für das Ziel?']],
  stufen:['Welche Anzahlen erfüllen das Ziel nicht?','Nur 0 und 1 erfüllen das Ziel nicht. Addiere ihre Wahrscheinlichkeiten.','Ein ähnlicher Fall: Das Gegenteil hat zusammen $0,3$. Dann hat das Ziel $1 − 0,3 = 0,7$. Das sind 70 %.'],
  beleg:'$1 − (0,1216 + 0,2702) = 0,6082$. Das sind rund 60,8 %.',
  woerter:[['Drop-Rate','Chance auf einen seltenen Gegenstand bei einer Ziehung'],['mindestens 2','2 oder mehr']],
  auftrag:'Schreibe Lukas eine Antwort in zwei Sätzen. Nenne eine Zahl als Beleg.',anfang:'Lukas, die Statistik zeigt nur …'
 },
 korb:{
  thema:'Binomialverteilung, mindestens k',einstieg:'die Auswertung einer Trainings-App',
  szene:'Jonas trifft beim Freiwurf mit 70 %. Er wirft 10 Freiwürfe.',
  karte:{kopf:'🏀 Trainings-App',ziel:'Triff mindestens 7 von 10 Freiwürfen.',werte:[['Trefferquote','70 %'],['Deine Chance','$P(X = 7) ≈ 26,7 %$']],urteil:'Das Ziel ist unwahrscheinlich.'},
  tabelle:['$k$','$P(X = k)$',[['7','0,2668'],['8','0,2335'],['9','0,1211'],['10','0,0282']]],
  frage:'Wie groß ist die Chance auf mindestens 7 Treffer?',einheit:'%',wert:65,tol:0.15,
  fehler:[[26.7,'Das ist die Chance auf genau 7. Welche Trefferzahlen gehören noch zu „mindestens 7“?'],[38.3,'Du hast erst ab 8 addiert. Erreicht Jonas mit genau 7 Treffern sein Ziel?'],[35,'Das ist die Chance auf höchstens 6 Treffer. Du suchst das Gegenteil.'],[62.1,'Hier fehlt eine Trefferzahl. Wie viele Freiwürfe kann Jonas höchstens treffen?']],
  stufen:['Welche Trefferzahlen erfüllen das Ziel?','Das Ziel ist mit 7, 8, 9 oder 10 Treffern erreicht. Addiere diese Werte.','Ein ähnlicher Fall: Für mindestens 9 Treffer gilt $0,1211 + 0,0282 = 0,1493$. Das sind rund 14,9 %.'],
  beleg:'$0,2668 + 0,2335 + 0,1211 + 0,0282 = 0,6496$. Das sind rund 65 %.',
  woerter:[['Trefferquote','Anteil der Würfe, die in den Korb gehen'],['mindestens 7','7 oder mehr']],
  auftrag:'Schreibe Jonas eine Antwort in zwei Sätzen. Nenne eine Zahl als Beleg.',anfang:'Jonas, die App zeigt nur …'
 },
 handy:{
  thema:'Vertragskosten vergleichen',einstieg:'eine Werbung für einen Handyvertrag',
  szene:'Mia braucht ein neues Handy. Lukas schickt ihr diese Werbung.',
  karte:{kopf:'📣 Vertragswerbung',ziel:'Das neue Handy für 0 €. Laufzeit 24 Monate.',werte:[['Monatspreis','40 €'],['Anschluss, einmalig','40 €']],urteil:'Günstiger bekommst du es nirgends.'},
  tabelle:['Mias Alternative','Preis',[['Handy kaufen, einmalig','420 €'],['Tarif je Monat','15 €']]],
  frage:'Wie viel Euro beträgt der Unterschied nach 24 Monaten?',einheit:'€',wert:220,tol:0.5,
  fehler:[[180,'Fast. Lies die Werbung noch einmal. Welcher Preis fällt nur einmal an?'],[25,'Das ist der Unterschied für einen Monat. Der Vertrag läuft 24 Monate.'],[600,'Du hast nur die Monatspreise verglichen. Welche einmaligen Kosten gibt es auf beiden Seiten?'],[640,'Bei der Alternative fehlt noch ein Preis. Woher kommt das Handy?'],[1000,'Das ist der Gesamtpreis der Werbung. Was kostet Mias Alternative?'],[780,'Das ist der Gesamtpreis von Mias Alternative. Was kostet die Werbung?']],
  stufen:['Welche Kosten fallen einmal an? Welche jeden Monat?','Berechne beide Gesamtpreise. Rechne jeweils 24 Monatspreise plus die einmaligen Kosten.','Ein ähnlicher Fall: 12 Monate zu 10 € und einmalig 30 €. Das sind $12 * 10 + 30 = 150$ Euro.'],
  beleg:'Werbung: $24 * 40 + 40 = 1000$ Euro. Alternative: $24 * 15 + 420 = 780$ Euro. Der Unterschied beträgt 220 €.',
  woerter:[['Laufzeit','so lange zahlst du mindestens'],['einmalig','nur ein einziges Mal']],
  auftrag:'Schreibe Mia einen Rat in zwei Sätzen. Nenne eine Zahl als Beleg.',anfang:'Mia, vergleiche zuerst …'
 },
 sneaker:{
  thema:'Kosten einer Ratenzahlung beurteilen',einstieg:'der Rat einer Freundin zur Ratenzahlung',
  szene:'Jonas will neue Sneaker. Er fragt Mia, ob sich Raten lohnen.',
  karte:{kopf:'👟 An der Kasse',ziel:'Zahle in 12 Monatsraten.',werte:[['Rate je Monat','15 €'],['Gebühr, einmalig','9 €']],urteil:'Mia: „Da zahlst du über ein Viertel drauf.“'},
  tabelle:['Sofort zahlen','Preis',[['Sneaker','150 €']]],
  frage:'Wie viel Euro zahlt Jonas mit Raten mehr?',einheit:'€',wert:39,tol:0.5,
  fehler:[[30,'Die Raten stimmen. Lies die Karte noch einmal. Was kommt einmalig dazu?'],[189,'Das ist der Gesamtpreis mit Raten. Wie viel mehr ist das als beim Sofortkauf?'],[180,'Das ist die Summe der Raten. Was kommt dazu und womit vergleichst du?'],[135,'Du hast nur eine Rate abgezogen. Wie viele Raten zahlt Jonas?']],
  stufen:['Was zahlt Jonas mit Raten insgesamt?','Rechne 12 Raten plus die Gebühr. Ziehe dann den Sofortpreis ab.','Ein ähnlicher Fall: 6 Raten zu 20 € und 5 € Gebühr. Das sind $6 * 20 + 5 = 125$ Euro. Sofort kostet es 110 €. Der Aufpreis ist 15 €.'],
  beleg:'$12 * 15 + 9 = 189$ und $189 − 150 = 39$. Jonas zahlt 39 € mehr. Ein Viertel von 150 € sind 37,50 €.',
  woerter:[['Rate','ein Teil des Preises, den du jeden Monat zahlst'],['Gebühr','Geld für einen Dienst']],
  auftrag:'Schreibe Jonas einen Rat in zwei Sätzen. Nenne eine Zahl als Beleg.',anfang:'Jonas, mit Raten zahlst du …'
 }
};

// Mitnehmen: vom kopierten Auftrag bis zum Link für die Klasse.
// Knopfnamen und Preise stammen aus den Anleitungen der Anbieter. Quellen und Datum stehen in README.md.
const STAND='27.12.2026';
// Claude darf diese Adresse laut Anleitung in der Grundeinstellung laden. Für ChatGPT ist das nicht zugesagt, dort hängt die Lehrkraft die Datei an.
const VORLAGE='https://raw.githubusercontent.com/TimonNetzel/sol-werkstatt/main/vorlage/';
const DATEIEN='<a href="vorlage/vorlage.html" download>Vorlage</a> oder <a href="vorlage/vorlage-formeln.html" download>Vorlage mit Formeln</a>.';
const KI={
 claude:{
  name:'Claude',schluss:'Veröffentliche die fertige App als Artefakt, damit ich sie als Link teilen kann. Gib mir die HTML-Datei zusätzlich zum Drucken.',
  vorlage:['Lade '+VORLAGE+'vorlage.html und lies darin die Anleitung.','Braucht das Thema Formeln, lade stattdessen '+VORLAGE+'vorlage-formeln.html','Klappt das Laden nicht, baue nichts Eigenes. Sag es mir, dann gebe ich dir die Datei.'],
  vorlageHinweis:'Claude lädt die geprüfte Vorlage selbst. Scheitert das, lade sie hier herunter und gib sie Claude: '+DATEIEN,
  oeffnen:'Öffne <a href="https://claude.ai/code">claude.ai/code</a> und melde dich an. Klicke unter dem Eingabefeld auf das Menü für Repositories. Wähle dort „No repository“.',
  oeffnenHinweis:'Ein Repository ist eine Ablage für Programmierer. Du brauchst hier keine.',
  adresse:'claude.ai/code',menue:['Select repository',['No repository']],
  einfuegenHinweis:'In unserem Test kamen die Fragen nach 17 Sekunden. Der Ablauf stand nach knapp 2 Minuten, die App nach weiteren gut 4 Minuten. Der Auftrag war damals kürzer, ohne Verlaufsplan und ohne Vorlage.',
  teilen:'Öffne die fertige Seite und klicke auf „Share“. Wähle „Anyone with the link“. Kopiere den Link für deine Klasse.',
  teilenHinweis:'Laut Anleitung öffnen Schüler den Link ohne Konto und ohne Anmeldung.',
  fenster:['Share',['Only you','Anyone with the link']],
  kosten:'Claude Pro kostet 20 US-Dollar im Monat, dazu kommt die Steuer. Claude Code ist darin enthalten, in der Gratis-Version nicht.',
  quellen:[['Preise','https://claude.com/pricing'],['Teilen','https://support.claude.com/en/articles/9547008-share-artifacts']]
 },
 chatgpt:{
  name:'ChatGPT',schluss:'Mache aus der fertigen App mit @Sites eine Website, ohne Datenbank und ohne Anmeldung. Übernimm die HTML-Datei unverändert. Veröffentliche sie erst nach meinem Ja. Gib mir die HTML-Datei zusätzlich zum Drucken.',
  vorlage:['Ich habe dir die Vorlage als HTML-Datei angehängt. Lies darin zuerst die Anleitung.','Fehlt die Datei, baue nichts Eigenes. Bitte mich darum.'],
  vorlageHinweis:'Lade zuerst die geprüfte Vorlage herunter und hänge sie an den Auftrag an: '+DATEIEN,
  oeffnen:'Öffne <a href="https://chatgpt.com">chatgpt.com</a> im Browser und melde dich an. Starte einen neuen Chat.',
  oeffnenHinweis:'Im Auftrag steht das Wort „Website“. Daran erkennt ChatGPT, dass es eine Seite bauen soll.',
  adresse:'chatgpt.com',menue:['Neuer Chat',['Baue mit mir eine Unterrichtsstunde …']],
  einfuegenHinweis:'Mit ChatGPT haben wir den Auftrag noch nicht getestet. Es kann anders ablaufen als hier gezeigt.',
  teilen:'Öffne die fertige Website und klicke auf „Share“. Wähle „Anyone on the internet“ und veröffentliche sie. Kopiere den Link für deine Klasse.',
  teilenHinweis:'Laut Anleitung ist eine öffentliche Seite ohne Konto erreichbar. Fehlt der Eintrag, ist er für dein Konto nicht freigeschaltet.',
  fenster:['Share',['Only those invited','Anyone on the internet']],
  kosten:'ChatGPT Plus kostet 20 US-Dollar im Monat. Das Veröffentlichen ist bis zum 31. Januar 2027 kostenlos. Danach gibt es jeden Monat ein Freikontingent.',
  quellen:[['Preise','https://learn.chatgpt.com/docs/pricing'],['Veröffentlichen','https://learn.chatgpt.com/docs/sites/publishing-and-sharing'],['Kontingent','https://learn.chatgpt.com/docs/sites/usage-and-cost']]
 }
};
// Der erste Satz ist der echte Änderungswunsch aus dem Test.
const WUNSCH='Ich unterrichte Deutsch, Weg C soll nicht rechnen, sondern die Aussage einer Expertin aus dem Kommentar prüfen.';
const WUENSCHE=['Einige Schüler lesen langsam. Kürze alle Aufgabentexte um die Hälfte.','Ersetze den Selbstcheck durch ein Partnerquiz mit vier Fragen.','Füge nach dem Lernweg einen Teamauftrag mit drei Rollen ein. Der Lernweg wird dafür kürzer.'];
