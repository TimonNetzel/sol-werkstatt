#!/usr/bin/env python3
"""Stilprüfung gegen typische KI-Zeichen in Unterrichtsmaterial.

Aufruf: python3 _werkzeuge/stilcheck.py DATEI [DATEI ...]
Geprüft werden .html, .js (nur Zeichenketten) und .md. PDFs sind nicht nötig, weil sie aus den HTML- und JS-Quellen entstehen.

Fehler (Rückgabewert 1): Gedankenstrich (– und —) im Text, Semikolon, Bindestrich mit Leerzeichen als Trenner.
Der Bau prüft zusätzlich sämtliche Quellen auf Trennpunkte, auch in Skripten.
Hinweise zur Aufgabensprache (CLAUDE.md, Abschnitt „Sprache“): Sätze über 20 Wörter, Passiv, drei oder mehr Wörter
auf „-ung“ in einem Satz, schwere Wörter mit Ersatzvorschlag. Bei HTML zählt dafür der Lehrkraftteil nicht mit.
Ausgenommen sind Formeln ($...$, $$...$$, \\(...\\), \\[...\\]), Code, Tags, Style/Script bei HTML
und Bereichsangaben ohne Leerzeichen (3–5, a–c). Das Minus in Rechnungen (20 − 30) wird nicht beanstandet.
"""
import html
import re
import sys

def trennpunkte(name, roh):
    # Auch verschachtelte Templates, HTML-Entities und JS-/CSS-Escapes prüfen.
    for nr, line in enumerate(roh.splitlines(), 1):
        line = html.unescape(re.sub(
            r"\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|0*(b7|2022|22c5)\b)",
            lambda m: chr(int(next(x for x in m.groups() if x), 16)), line, flags=re.I))
        if name == 'formeln.js':
            line = line.replace("'⋅'", "").replace("[⋅+", "[+")
        if name == 'rechner.js':
            line = line.replace("⋅10ˣ", "").replace("⋅10^", "")
        line = re.sub(r"(?<=[0-9)]) ⋅ (?=[0-9(])|(?<=\ba) ⋅ (?=b\b)", "", line)
        if re.search("[·•‧∙⋅●]", line):
            raise ValueError(f"{name}:{nr} Trennpunkt. Für Multiplikation den Operator U+22C5 zwischen Faktoren verwenden.")


FEHLER = [
    ("Gedankenstrich", re.compile(r"(?:^|\s)[–—]|[–—](?:\s|$)")),
    ("Semikolon", re.compile(r";")),
    ("Bindestrich als Trenner", re.compile(r"[A-Za-zÄÖÜäöüß]{3,}[.,)]? - [A-Za-zÄÖÜäöüß]{3,}")),
]
HINWEISE = [
    ("Floskel", re.compile(r"in der heutigen zeit|zusammenfassend lässt sich|es ist wichtig zu beachten|es lässt sich festhalten|im folgenden wird|tauchen wir ein", re.I)),
    ("Kontrastmuster", re.compile(r"nicht nur\b[^.!?\n]{0,80}\bsondern auch|es geht nicht (nur )?um\b[^.!?\n]{0,60}\bsondern", re.I)),
]
SCHWER = {
    "vermutlich": "wahrscheinlich", "mittels": "mit", "anhand": "mit", "hinsichtlich": "bei, zu",
    "bezüglich": "zu", "diesbezüglich": "dazu", "gemäß": "nach", "sofern": "wenn", "zwecks": "für",
    "infolge": "wegen", "seitens": "von", "erfolgen": "Verb benutzen", "erfolgt": "Verb benutzen",
    "erfolgte": "Verb benutzen", "nachfolgend": "unten", "vorliegend": "dieser", "obig": "oben",
    "etwaig": "möglich", "ggf.": "wenn nötig", "bzw.": "oder", "beziehungsweise": "oder",
    "fiktiv": "weglassen", "fiktiven": "weglassen", "unter Berücksichtigung": "mit",
    "im Rahmen": "bei", "dergleichen": "solche", "derartig": "so ein",
}
SCHWER_RX = re.compile(r"(?<![\wÄÖÜäöüß])(" + "|".join(re.escape(w) for w in sorted(SCHWER, key=len, reverse=True)) + r")(?![\wÄÖÜäöüß])", re.I)
PASSIV = re.compile(r"\b(wird|werden|wurde|wurden|worden)\b.*(\bge[a-zäöüß]{2,}(t|en)\b|\b[a-zäöüß]{3,}(iert|et)\b(?=\s*([,.!?:]|$)))", re.I)
UNG = re.compile(r"\b[A-ZÄÖÜ][a-zäöüß]*ung(en)?\b")
WORT = re.compile(r"[A-Za-zÄÖÜäöüß0-9\uE000]+")
SATZENDE = re.compile(r"(?<=[.!?:])\s+(?=[A-ZÄÖÜ„\uE000])")
MAX_WOERTER = 20
MATHE = re.compile(r"\$\$.*?\$\$|\$[^$\n]+\$|\\\(.*?\\\)|\\\[.*?\\\]", re.S)


def bereinigen(text):
    text = MATHE.sub("\uE000", text)
    text = re.sub(r"<!--.*?-->", " ", text, flags=re.S)
    text = re.sub(r"<(script|style|code|pre|svg)\b.*?</\1>", " ", text, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    return html.unescape(text)


def text_html(roh):
    return bereinigen(roh)


def ohne_lehrkraft(roh):
    return re.sub(r'<section[^>]*\bteacher-only\b[^>]*>.*?</section>', " ", roh, flags=re.S | re.I)


def lesbarkeit(text):
    """Hinweise zur Aufgabensprache je Satz: lange Sätze, Passiv, gehäufte „-ung“-Wörter, schwere Wörter."""
    treffer = []
    for zeile in text.splitlines():
        z = " ".join(zeile.split())
        for satz in SATZENDE.split(z):
            n = len(WORT.findall(satz))
            if n > MAX_WOERTER:
                treffer.append((f"Satz mit {n} Wörtern, besser zwei Sätze", satz))
            if PASSIV.search(satz):
                treffer.append(("Passiv, besser aktiv", satz))
            if len(UNG.findall(satz)) >= 3:
                treffer.append(("viele Wörter auf -ung, besser Verben", satz))
            for m in SCHWER_RX.finditer(satz):
                w = m.group(1)
                ersatz = SCHWER.get(w) or SCHWER.get(w.lower()) or ""
                treffer.append((f"schweres Wort „{w}“ → {ersatz}", satz))
    return treffer


def text_md(roh):
    roh = re.sub(r"```.*?```", " ", roh, flags=re.S)
    roh = re.sub(r"`[^`\n]*`", " ", roh)
    return bereinigen(roh)


def text_js(roh):
    # Zeichenketten in '...', "..." und `...` einsammeln, Kommentare vorher entfernen
    roh = re.sub(r"/\*.*?\*/", " ", roh, flags=re.S)
    roh = re.sub(r"(?m)^\s*//.*$", " ", roh)
    teile = []
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", roh, flags=re.S):
        s = next(g for g in m.groups() if g is not None)
        s = re.sub(r"\$\{\s*KD?\([^}]*\}", "\uE000", s)
        s = re.sub(r"\$\{[^}]*\}", " ", s)
        s = s.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
        # Zeichenketten ohne Buchstabenwörter (Farben, Selektoren, Pfade, Code) überspringen
        if re.search(r"[A-Za-zÄÖÜäöüß]{3,}\s+[A-Za-zÄÖÜäöüß]{2,}", s) and not re.match(r"^\s*[.#]?[\w-]+\s*[:{(]", s):
            teile.append(bereinigen(s))
    return "\n".join(teile)


def pruefen(pfad):
    with open(pfad, encoding="utf-8", errors="replace") as f:
        roh = f.read()
    ext = pfad.rsplit(".", 1)[-1].lower()
    if ext == "js":
        text = text_js(roh)
    elif ext == "md":
        text = text_md(roh)
    else:
        text = text_html(roh)
    fehler, hinweise = [], []
    lesen = text_html(ohne_lehrkraft(roh)) if ext not in ("js", "md") else text
    for nr, zeile in enumerate(text.splitlines(), 1):
        z = " ".join(zeile.split())
        if not z:
            continue
        for name, rx in FEHLER:
            if rx.search(z):
                fehler.append((name, z))
        for name, rx in HINWEISE:
            if rx.search(z):
                hinweise.append((name, z))
    hinweise += lesbarkeit(lesen)
    return fehler, hinweise


def kurz(z, n=110):
    return z if len(z) <= n else z[:n] + " …"


def main(args):
    if not args:
        print(__doc__)
        return 2
    summe = 0
    for pfad in args:
        try:
            fehler, hinweise = pruefen(pfad)
        except OSError as e:
            print(f"⚠️ {pfad}: {e}")
            summe += 1
            continue
        if not fehler and not hinweise:
            print(f"ok  {pfad}")
            continue
        print(f"{'⚠️' if fehler else 'Hinweis'} {pfad}: {len(fehler)} Fehler, {len(hinweise)} Hinweise")
        for name, z in fehler[:40]:
            print(f"   [{name}] {kurz(z)}")
        # je Art höchstens 6 Beispiele, damit seltene Hinweise nicht untergehen
        arten = {}
        for name, z in hinweise:
            art = re.sub(r"„.*?“|\d+", "…", name)
            arten.setdefault(art, []).append((name, z))
        for art, liste in arten.items():
            for name, z in liste[:6]:
                print(f"   (Hinweis {name}) {kurz(z, 160)}")
            if len(liste) > 6:
                print(f"   (Hinweis {art}) … und {len(liste) - 6} weitere")
        if len(fehler) > 40:
            print(f"   … und {len(fehler) - 40} weitere")
        summe += len(fehler)
    return 1 if summe else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
