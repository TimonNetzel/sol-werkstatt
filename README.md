# SOL-Werkstatt / Entwurf „Umbauen“

SOL steht für selbstorganisiertes Lernen. Die Werkstatt ist kostenlos und braucht keine Anmeldung.

Die [Werkstatt](index.html) zeigt anderen Lehrkräften, wie sich eine SOL-Stunde mit einem Satz an die KI ändern lässt. Sie stellen Fach, Lebenswelt, Hilfe und Zeit um. Die Schülervorschau ändert sich sofort und lässt sich lösen. Am Ende steht ein Auftrag für Claude oder ChatGPT zum Kopieren. Dort lässt sich jedes Fach eintragen.

| Beispiel | Behauptung | Ergebnis |
| --- | --- | --- |
| Mathematik, Handyspiel | „Das Ziel ist unwahrscheinlich.“ | stimmt nicht, rund 60,8 % |
| Mathematik, Basketball | „Das Ziel ist unwahrscheinlich.“ | stimmt nicht, rund 65 % |
| Wirtschaft, Handy | „Günstiger bekommst du es nirgends.“ | stimmt nicht, die Alternative ist 220 € günstiger |
| Wirtschaft, Sneaker | „Da zahlst du über ein Viertel drauf.“ | stimmt, 39 € von 150 € |

[Desktop](ansichten/01-start.png) / [Mehr Hilfe und Doppelstunde](ansichten/02-wirtschaft-mehr-hilfe.png) / [Handy](ansichten/03-handy.png) / [Doppelstunde am Handy](ansichten/04-handy-doppelstunde.png) / [Aufgabe am Handy](ansichten/05-handy-aufgabe.png)

## Prüfstand

[pruefen.js](pruefen.js) testet alle 16 Einstellungen bei 1366, 390 und 340 Pixel Breite in Chromium. Es rechnet die Ergebnisse, die Tabellenwerte und jede typische Fehleingabe unabhängig nach. Alle Prüfungen waren fehlerfrei.

Offen bleiben:

- Eine frühere Fassung des Auftrags lief einmal erfolgreich in Claude, mit einem Thema aus Deutsch. ChatGPT steht aus.
- Die fachneutrale Fassung des Auftrags lief noch nicht in einer KI. Die Prüfung deckt nur den Text ab.
- Kein Test auf einem echten Handy, in Safari oder mit einer Lehrkraft ohne Vorwissen. Rollen-Agenten liefen nicht.
- Die Beispielpreise sind erfunden. Die Vorschau zeigt eine Kostprobe, keine vollständige Stunde.
- Die Seite speichert nichts. Neuladen setzt alles zurück.

## Bauen und prüfen

```sh
python3 bauen.py
node pruefen.js --bilder
```

Der erste Bau lädt KaTeX per npm. Die fertige [index.html](index.html) braucht kein Internet.

| Datei | Aufgabe |
| --- | --- |
| [inhalt.js](quelle/inhalt.js) | Beispiele, Fehlerhinweise, Hilfen, Phasen und die Sätze an die KI |
| [app.js](quelle/app.js) | Steuerung, Landkarte, Prüfung und Auftragstext, ohne Fachinhalt |
| [werkstatt.css](quelle/werkstatt.css) | Gestaltung |
| [pruefen.js](pruefen.js) | rechnet alle Aufgaben selbst nach und testet jede Einstellung |

Für ein neues Fach: Beispiele in `BEISPIELE`, Auswahl in `REGLER` und `KONTEXTE`, Sätze in `SAETZE` ergänzen. Den Fachnamen setzt `fachname()` in app.js.

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE). Du darfst alles nutzen, ändern und weitergeben. Der Lizenztext mit dem Urhebervermerk muss dabei bleiben. Die Formeln setzt [KaTeX](https://github.com/KaTeX/KaTeX), ebenfalls unter MIT-Lizenz.
