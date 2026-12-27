# Vorlage für SOL-Stunden

Die KI füllt nur den Block `INHALT`. Landkarte, Prüfen, Hilfen und Speichern sind fertig und getestet. Die Anleitung für die KI steht am Anfang jeder Datei.

| Datei | Wofür |
| --- | --- |
| [vorlage.html](vorlage.html) | alle Fächer ohne Formeln, 62 KB, Beispielstunde Deutsch |
| [vorlage-formeln.html](vorlage-formeln.html) | Fächer mit Formeln, 496 KB, Beispielstunde Mathematik |
| [pruefe-inhalt.js](pruefe-inhalt.js) | prüft den Inhalt einer Stunde: `node pruefe-inhalt.js STUNDE.html` |
| [pruefen.js](pruefen.js) | spielt eine Stunde durch: `node pruefen.js --datei STUNDE.html`, braucht Playwright |

[Landkarte](ansichten/01-landkarte.png) / [Hinweis zum Fehler](ansichten/02-hinweis-zum-fehler.png) / [Sätze antippen am Handy](ansichten/03-handy-antippen.png) / [Formeln](ansichten/04-mathe-formeln.png) / [Lehreransicht](ansichten/05-lehrkraft.png) / [Landkarte am Handy](ansichten/06-handy-landkarte.png)

## Was drin ist

| Schicht | Inhalt |
| --- | --- |
| Fest | Speichern, Handyansicht, drei Hilfestufen, Hinweise zu Fehlern, Bedienung mit Tastatur |
| Leicht änderbar | Ziel, Indikatoren, Texte, Aufgaben, Zeiten, Lernwege, Farben, vier Landkarten |
| Zum Dazunehmen | Lehreransicht mit Uhr, Lernblatt zum Drucken, Teamauftrag mit Rollen, Quiz zu zweit |

Aufgabentypen: Zahl, Auswahl, Satz antippen, Zuordnen, freier Text. Dazu kommen Abstimmung und Quizkarten ohne Wertung.

`#lehrkraft` am Ende der Adresse zeigt Uhr, Verlaufsplan und Lösungen. `#pruefung` zeigt, was im Inhalt fehlt.

## Gut zu wissen

- Nach drei Fehlversuchen lässt sich die Lösung zeigen. Selbstcheck und Abschluss haben einen Versuch und keine Hilfe.
- Der Vorschlag für den Lernweg zählt richtige Antworten, bei denen sich der Schüler nicht unsicher war.
- Einträge liegen doppelt im Browser. Auch wer sofort nach einem Klick neu lädt, behält den letzten Schritt. Sperrt er beide Speicher, steht ein Hinweis auf der Seite.
- Ändert die KI den Aufbau der Aufgaben, beginnt der Lernstand neu. Geänderte Texte und Zeiten schaden ihm nicht.
- Die Lösungen stehen auch in der Schülerseite. Wer den Quelltext liest, findet sie.
- Als Link bei Claude sind Drucken und Herunterladen gesperrt. Dort lassen sich die Texte kopieren. Zum Drucken die HTML-Datei auf dem Computer öffnen.

## Prüfstand

```sh
python3 bauen.py
node vorlage/pruefen.js --bilder
node vorlage/pruefen.js --datei STUNDE.html
```

[pruefen.js](pruefen.js) spielt beide Stunden auf jedem Weg bei 1366, 390 und 340 Pixel Breite durch. Es testet jeden Fehlerhinweis, gesperrten Speicher, einen Rahmen ähnlich wie bei Claude, die Tastatur, alle Zusätze und 31 kaputte Inhalte. Alle 1292 Prüfungen waren am 27.12.2026 in Chromium fehlerfrei. Selten meldet der Lauf „ohne IndexedDB nach Neuladen“. Dann hat Chromium bei einer lokal geöffneten Datei auch die erste Kopie verloren. In einem eigenen Test geschah das 3 von 423 Mal, über eine Webadresse 0 von 211 Mal.

Offen:

- ChatGPT hat die Vorlage noch nicht gefüllt. Claude füllte `vorlage.html` am 27.12.2026 zweimal fehlerfrei. Danach wurden Anleitung und Ansicht verbessert. Mit der neuen Fassung lief noch kein Test in einer KI. `vorlage-formeln.html` ist noch ungetestet.
- Kein echtes Handy, kein Safari, kein Firefox, keine Klasse.
- Als Artefakt bei Claude veröffentlicht, dort aber nicht durchgespielt. Nicht als Website bei ChatGPT veröffentlicht.
- Die Beispielstunden sind erfunden und nicht im Unterricht erprobt.
