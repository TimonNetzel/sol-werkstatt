"""Baut die SOL-Werkstatt und die Stunde „Erleben“ aus quelle/ und die beiden Vorlagen aus vorlage/quelle/.

Aufruf im Stamm des Repos: python3 bauen.py
KaTeX kommt beim ersten Bau einmal per npm nach .katex und steckt danach in der fertigen Datei.
"""
import base64
import re
import subprocess
import sys
from pathlib import Path

from stilcheck import trennpunkte

HERE = Path(__file__).resolve().parent
SRC = HERE / "quelle"


def katex():
    k = HERE / ".katex/node_modules/katex/dist"
    if not (k / "katex.min.js").exists():
        subprocess.run(["npm", "install", "--no-save", "--silent", "--prefix", str(HERE / ".katex"), "katex@0.16"], check=True)

    def ff(m):
        fam = re.search(r'font-family:"?KaTeX_(\w+)', m[0])[1]
        if fam not in ("Main", "Math"):
            return ""
        f = re.search(r"url\(fonts/([^)]+\.woff2)\)", m[0])[1]
        b64 = base64.b64encode((k / "fonts" / f).read_bytes()).decode()
        return re.sub(r"src:[^;}]+", f'src:url(data:font/woff2;base64,{b64}) format("woff2")', m[0])

    css = re.sub(r"@font-face\{[^}]*\}", ff, (k / "katex.min.css").read_text())
    return css, (k / "katex.min.js").read_text().replace("</script", "<\\/script")


def einbetten(datei):
    if datei.suffix == ".webp":
        return "data:image/webp;base64," + base64.b64encode(datei.read_bytes()).decode()
    return datei.read_text(encoding="utf-8")


def vorlagen(ziel, css, js):
    """vorlage.html ohne Formelsatz, vorlage-formeln.html mit KaTeX. Der feste Teil ist in beiden gleich."""
    q = HERE / "vorlage/quelle"
    lies = {f.name: f.read_text(encoding="utf-8") for f in q.iterdir()}
    for name, text in lies.items():
        trennpunkte(name, text)
    ziel.mkdir(parents=True, exist_ok=True)
    for datei, inhalt, formeln in (("vorlage.html", "inhalt-deutsch.js", False), ("vorlage-formeln.html", "inhalt-mathe.js", True)):
        seite = lies["vorlage.html.in"]
        for marke, text in (
            ("@INHALT@", lies[inhalt].rstrip()),
            ("@CSS@", lies["vorlage.css"]),
            ("@KATEXCSS@", f"<style>{css}</style>\n" if formeln else ""),
            ("@KATEXJS@", f'<script id="formelsatz">{js}</script>\n' if formeln else ""),
            ("@PRUEFUNG@", lies["pruefung.js"]),
            ("@KERN@", lies["kern.js"]),
        ):
            assert seite.count(marke) == 1, marke
            seite = seite.replace(marke, text)
        (ziel / datei).write_text(seite, encoding="utf-8")
        print(datei, len(seite.encode()) // 1024, "KB")


def erleben(ziel):
    """Füllt vorlage.html mit der kurzen Stunde. Der Rahmen der Werkstatt kommt als eigener Block ans Ende."""
    seite = (ziel / "vorlage/vorlage.html").read_text(encoding="utf-8")
    a, e = "// ===== INHALT ANFANG =====\n", "// ===== INHALT ENDE ====="
    seite = seite[: seite.index(a) + len(a)] + (SRC / "erleben-inhalt.js").read_text(encoding="utf-8") + seite[seite.index(e) :]
    css, js = ((SRC / f"erleben.{x}").read_text(encoding="utf-8") for x in ("css", "js"))
    vorn, hinten = seite.rsplit("</body>", 1)
    seite = f"{vorn}<!-- Rahmen der Werkstatt, gehört nicht zur Vorlage -->\n<style>\n{css}</style>\n<script>\n{js}</script>\n</body>{hinten}"
    (ziel / "erleben.html").write_text(seite, encoding="utf-8")
    print("erleben.html", len(seite.encode()) // 1024, "KB")


def main():
    ziel = Path(sys.argv[1] if len(sys.argv) > 1 else HERE)
    for f in SRC.iterdir():
        if f.suffix in (".js", ".in"):
            trennpunkte(f.name, f.read_text(encoding="utf-8"))
    css, js = katex()
    seite = (SRC / "index.html.in").read_text(encoding="utf-8")
    seite = re.sub(r"\{\{([\w.-]+)\}\}", lambda m: einbetten(SRC / m[1]), seite)
    seite = seite.replace("@KATEXCSS@", css).replace("@KATEXJS@", js)
    ziel.mkdir(parents=True, exist_ok=True)
    (ziel / "index.html").write_text(seite, encoding="utf-8")
    print("index.html", len(seite.encode()) // 1024, "KB")
    vorlagen(ziel / "vorlage", css, js)
    erleben(ziel)
    q = HERE / "vorlage/quelle"
    subprocess.run([sys.executable, str(HERE / "stilcheck.py"), str(SRC / "inhalt.js"), str(SRC / "erleben-inhalt.js"), str(SRC / "erleben.js"), str(SRC / "index.html.in"), str(q / "inhalt-deutsch.js"), str(q / "inhalt-mathe.js")], check=False)


if __name__ == "__main__":
    main()
