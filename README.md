# Die Fourier-Transformation, erklärt

Eine Erklärseite auf Deutsch für neugierige Menschen ohne Mathematikstudium. Wer sie gelesen hat, soll in eigenen Worten sagen können, wie man aus einer wackligen Kurve die Wellen herausliest, aus denen sie besteht. Schwesterseite von [math_riemann](https://github.com/tillg/math_riemann), im selben [Bruno Design](https://tillg.github.io/BrunoDesign/bruno.html).

**→ https://tillg.github.io/math_fourier/** (GitHub Pages, aus `index.html` im Branch `main`), auf Englisch: https://tillg.github.io/math_fourier/en/

![Vorschau der Seite](assets/poster-preview.png)

## Ansehen

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und nichts zu installieren. Bruno in 3D braucht eine Internetverbindung, weil three.js (r128) von cdnjs geladen wird.

## Aufbau der Seite

| Kapitel | Anker | Inhalt |
|---|---|---|
| Start | `start` | Bruno wandert über die Summe, dahinter stehen ihre drei Wellen |
| 1. Eine Welle und ihre drei Einstellungen | `welle` | Höhe, Frequenz, Verschiebung |
| 2. Drei Wellen werden zu einer Kurve | `summe` | Addieren ist leicht, die Umkehrung ist die Aufgabe |
| 3. Der Test | `test` | Multiplizieren und Durchschnitt bilden, an einer reinen Welle |
| 4. Stören die anderen Wellen nicht? | `mischung` | Der Test zerfällt in drei Tests, die fremden ergeben null |
| 5. Zwei Tests und ein Pfeil | `verschiebung` | Sinus und Kosinus: Länge = Höhe, Richtung = Verschiebung |
| 6. Dasselbe als Bild: Aufwickeln | `wickeln` | Schwerpunkt der aufgewickelten Kurve, die Formel aus den Büchern |
| 7. Das Spektrum | `spektrum` | Alle Frequenzen, Rückweg, Wellen ausschalten |
| 8. Sogar Ecken bestehen aus Wellen | `ecken` | Rechteck aus Sinuswellen, Fourier 1807 |
| 9. Warum das so schnell geht | `schnell` | Halbieren, FFT |
| 10. Fourier im Alltag | `alltag` | Anwendungen, oft genug und lang genug messen, Quellen |

## Das Beispielsignal

```
x(t) = 1 · sin(360° · 2 · t) + 0,6 · sin(360° · 5 · t + 60°) + 0,35 · sin(360° · 9 · t + 120°)
```

## Dateien

- `index.html`: Text, Aufbau und seitenspezifische Stile, das deutsche Original
- `en/index.html`: die englische Fassung, von einer KI übersetzt, mit rotem Hinweisbalken ganz oben
- `signal.js`: die Mathematik (Signal, Test, Rechteck, Rechenschritte)
- `figures.js`: zeichnet alle Bilder als SVG, gerechnet aus `signal.js`. Texte stehen zweisprachig als `tr('deutsch', 'englisch')`
- `bruno-hero.js`: Bruno in 3D über der Summenkurve
- `green-graphite.css`, `gg-lang.js`: Kopien aus dem Bruno Design (Stylesheet und Helfer für den Sprachschalter)
- `test/signal.test.js`: prüft die Mathematik und die Zahlen im Text, Start mit `node --test`
- `test/languages.test.js`: prüft, dass beide Sprachfassungen gleich aufgebaut sind

## Schreibregeln

Wie bei `math_riemann`: wenige Zahlen und Knöpfe, an Schulwissen anknüpfen, erst das Beispiel, dann die Regel. Winkel in Grad, Fachbegriffe nur einmal als Zusatz. Griechische Buchstaben außer π stehen nur in der Formel in Kapitel 6.

Änderungen am Text immer in beiden Sprachen im selben Commit machen. Die Anker bleiben in beiden Fassungen gleich, damit der Sprachschalter zum selben Kapitel führt.

## Bewusste Vereinfachungen

- Alle Beispiele nutzen ganze Frequenzen in genau einer Sekunde, damit fremde Wellen exakt null ergeben. Kapitel 10 sagt, was sonst passiert.
- „Durchschnitt mal 2“ gilt nicht für den konstanten Anteil bei 0 Hz. Das Beispiel hat keinen.
- „Praktisch jede Kurve“ in Kapitel 8 lässt die genauen Bedingungen weg.

Die Quell-PDF liegt lokal, ist aber nicht eingecheckt (Größe und Urheberrecht). Entscheidungen: [`DECISIONS.md`](DECISIONS.md).
