# Auftrag: Dart-Trainings-App „Oche“ – Ausbaustufe 2

Ausbaustufe 1 ist gebaut und abgenommen. Dieser Auftrag baut darauf auf und ist vollständig.

## 0. Arbeitsregeln (zuerst lesen, gelten immer)

1. Lies `docs/auftrag.md` (Stufe 1) und diese Datei vollständig, bevor du etwas änderst. Alles aus Stufe 1 gilt weiter, außer wo diese Datei es ausdrücklich ändert. Bei einem Widerspruch gilt diese Datei.
2. Halte dich wörtlich an Dateinamen, Funktionsnamen, Werte, Regeln und UI-Texte. UI-Texte stehen in „Anführungszeichen“ und werden exakt so übernommen (ohne die Anführungszeichen).
3. Füge nichts hinzu, was hier nicht verlangt ist: keine Bibliotheken, keine Frameworks, kein Build-Schritt, keine zusätzlichen Funktionen, keine Animationen, keine Emojis.
4. Ist etwas unklar, fehlt etwas, weicht ein Dateiname ab oder widerspricht sich etwas: halte an und frag nach. Rate nicht.
5. Bestehende Funktionen aus Stufe 1 bleiben erhalten. Alle Tests aus Stufe 1 bleiben grün; ein bestehender Test wird nur geändert, wo diese Datei eine Regel ändert, und dann steht das beim Schritt.
6. Arbeite die Schritte in Abschnitt 11 in genau dieser Reihenfolge ab. Nach jedem Schritt: `npm test`, Fehler beheben, committen (Commit-Text steht beim Schritt), `git push`.
7. Code-Stil wie in Stufe 1: Bezeichner Englisch, Kommentare und UI-Texte Deutsch, JSDoc für jede exportierte Funktion, kleine Module mit einer Aufgabe, keine doppelte Logik, kein toter Code.
8. Module unter `js/logic/` bleiben reine Funktionen ohne Zugriff auf `window`, `document`, `localStorage`, `indexedDB` oder die aktuelle Uhrzeit.
9. Kopiere `auftrag-2.md` unverändert nach `docs/auftrag-2.md`, falls sie dort noch nicht liegt.
10. Am Ende gehst du die Abnahme-Checkliste (Abschnitt 12) Punkt für Punkt durch und meldest je Punkt „erfüllt“ oder „nicht erfüllt“ mit Begründung.

## 1. Umfang

**Ausbaustufe 2 enthält genau:**
- A. neues Design „Spielbericht“ für die ganze App (Abschnitt 3)
- B. Statistik-Verlauf der letzten 8 Wochen (Abschnitt 4)
- C. Level-Pfad mit 500 Leveln in 11 Kapiteln (Abschnitt 5)
- D. Spiele X01, Cricket und Bob's 27 (Abschnitt 6)
- E. Missionen mit 48 Abzeichen (Abschnitt 7)

**Nicht in Ausbaustufe 2 (nicht bauen):** DartBot, Shanghai, Halve-It, 121 Checkout, Checkout-Wege, Freezes, Sprachausgabe, Mitteilungen, Kopfrechnen-Quiz, Trainingsplan, Online-Sync, Kamera.

## 2. Änderungen an Bestehendem

### 2.1 Version
- Version überall auf `2.0.0`: `package.json`, `CACHE_NAME = 'oche-2.0.0'` in `sw.js`, Text „Version 2.0.0“ in den Einstellungen.
- Alle neuen Dateien (auch die Schriftdateien) kommen in `APP_SHELL`.

### 2.2 Datenformen (Erweiterungen, keine neue Datenbank-Version)
Die IndexedDB bleibt Version 1. Neue Felder sind optional; fehlt ein Feld in alten Daten, gilt der Standardwert.

**Session**
- `kind`: zusätzlich `'level'`.
- `mode`: zusätzlich `'x01'`, `'cricket'`, `'bobs'`.
- Bei `kind: 'level'` enthält `params` zusätzlich `level` (1 bis 500); `level` (das Feld der Session) bleibt `null`.

**Aufnahme (Visit)**
- `context`: zusätzlich `'x01'` und `'cricket'`.
- `inputMode`: zusätzlich `'cricket'`.
- neu `player: 0 | 1` – 0 = „Ich“, 1 = „Gast“. Standard 0.
- neu `leg: number` – nur bei X01, Leg-Nummer ab 0. Standard 0.

Konstante in `js/logic/modes.js`: `export const PLAYER_NAMES = ['Ich', 'Gast'];`

### 2.3 Statistik und Serie nur für „Ich“
- `computeStats(visits)` und `trainingDays(visits)` werten nur Aufnahmen mit `(visit.player ?? 0) === 0` aus.
- `average` nutzt Aufnahmen mit `context` `'scoring'` **oder** `'x01'` (bisher nur `'scoring'`). Den Test aus Stufe 1 entsprechend erweitern.
- Alle übrigen Regeln aus Stufe 1, Abschnitt 5.8, bleiben.

### 2.4 Checkout-Dialog bei Summen-Eingabe
Im Dialog „Ausgecheckt! Mit wie vielen Darts?“ kommt ein vierter Knopf hinzu: „Kein Doppel, Bust“ (Stil `secondary`). Er speichert die Aufnahme als Bust (`bust: true`, `total: 0`, `checkout: false`, `dartsThrown: 3`) und stellt danach die Doppel-Frage mit „0“ bis „3“, wenn die Aufnahme ein Checkout-Versuch ist. Das gilt für Kontext `checkout` und `x01`.

## 3. Design „Spielbericht“

Die App sieht aus wie ein gedrucktes Wurfprotokoll: weißes Papier, schwarze Linien, eine Signalfarbe (Dartrot), schmale Schrift für große Zahlen, Schreibmaschinenschrift für Tabellen. Keine Karten mit Schatten, keine Pillenformen, keine Icons in der Tab-Leiste.

### 3.1 Schriften (lokal, für den Offline-Betrieb)
Lade die Dateien einmalig mit `npm pack` aus diesen Paketen, entpacke sie außerhalb des Repos und kopiere genau diese Dateien nach `fonts/`. Die Pakete kommen nicht in `package.json`.

| Paket | Datei im Paket | Ziel |
| --- | --- | --- |
| `@fontsource/archivo` | `files/archivo-latin-400-normal.woff2` | `fonts/archivo-400.woff2` |
| `@fontsource/archivo` | `files/archivo-latin-600-normal.woff2` | `fonts/archivo-600.woff2` |
| `@fontsource/archivo` | `files/archivo-latin-800-normal.woff2` | `fonts/archivo-800.woff2` |
| `@fontsource/archivo-narrow` | `files/archivo-narrow-latin-700-normal.woff2` | `fonts/archivo-narrow-700.woff2` |
| `@fontsource/ibm-plex-mono` | `files/ibm-plex-mono-latin-400-normal.woff2` | `fonts/plex-mono-400.woff2` |
| `@fontsource/ibm-plex-mono` | `files/ibm-plex-mono-latin-600-normal.woff2` | `fonts/plex-mono-600.woff2` |

Lege die Lizenztexte der drei Pakete als `fonts/LICENSE-archivo.txt`, `fonts/LICENSE-archivo-narrow.txt` und `fonts/LICENSE-plex-mono.txt` dazu. Fehlt eine Datei unter diesem Namen: anhalten und fragen.

In `css/app.css` per `@font-face` mit `font-display: swap` einbinden. Familiennamen: `"Archivo"` (400, 600, 800), `"Archivo Narrow"` (700), `"IBM Plex Mono"` (400, 600).

CSS-Variablen:

```css
--font-text: "Archivo", system-ui, sans-serif;
--font-narrow: "Archivo Narrow", "Archivo", system-ui, sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, monospace;
```

### 3.2 Farben (ersetzen die Tabelle aus Stufe 1, Abschnitt 8.1)

| Variable | Hell | Dunkel | Verwendung |
| --- | --- | --- | --- |
| `--bg` | `#FFFFFF` | `#121212` | Seitenfläche |
| `--text` | `#141414` | `#F1F0EC` | Schrift, dicke Linien, Hauptknopf |
| `--muted` | `#6E6E6E` | `#A3A3A3` | Nebentexte |
| `--faint` | `#8A8A8A` | `#7A7A7A` | zukünftige Tage, gesperrte Level |
| `--line` | `#D9D9D9` | `#333333` | Haarlinien |
| `--key` | `#EDECE8` | `#262626` | Tasten, markierte Tabellenzeile |
| `--key-alt` | `#D9D8D3` | `#363636` | Schnelltasten, Löschtaste |
| `--accent` | `#C8102E` | `#FF5A69` | Signalfarbe |
| `--on-accent` | `#FFFFFF` | `#121212` | Schrift auf Signalfarbe |
| `--on-text` | `#FFFFFF` | `#121212` | Schrift auf `--text`-Fläche |

Die Variablen `--surface` und `--danger` aus Stufe 1 entfallen; Fehlertexte nutzen `--accent`. Die Darstellung Hell, Dunkel und System funktioniert wie in Stufe 1.

### 3.3 Grundregeln
- Keine Karten: Abschnitte werden durch eine Linie von 2 px in `--text` getrennt, Zeilen durch Haarlinien von 1 px in `--line`.
- Eckenradius: Knöpfe und Felder 2 px, Tasten 0 px. Keine Schatten, keine Verläufe.
- Schriftgrößen nur: 11, 13, 15, 17, 20, 24, 30, 48, 150 px.
  - Große Zahlen und Titel: `--font-narrow`, Gewicht 700.
  - Fließtext und Beschriftungen: `--font-text`, 400 oder 600; Überschriften im Text 800.
  - Zahlen in Tabellen, Datumsangaben und Meta-Zeilen: `--font-mono`, 400 oder 600.
- Seitenränder 20 px (plus `env(safe-area-inset-*)`); Tastenblöcke laufen von Rand zu Rand.
- `--accent` erscheint nur: als Unterstrich der gewählten Option, als Balken über dem aktiven Tab, auf der Taste „OK“, für „Heute offen“, als Durchstreich-Markierung und für die laufende Eingabe in einer Tabelle.
- **Hauptknopf:** Fläche `--text`, Schrift `--on-text` 17 px 600, Höhe 56 px, volle Breite, Text links, rechts ein Pfeil (inline SVG, 22 × 22, Linie 2 px, eckige Enden).
- **Nebenknopf:** ohne Fläche, Schrift `--text` 15 px 600, unterstrichen mit 3 px Abstand, mindestens 44 px hoch.
- **Optionswahl (ersetzt alle Segment-Schalter):** Textknöpfe nebeneinander mit 16 px Abstand, 44 px hoch, Schrift 15 px. Gewählt: `--text`, 700, Unterstrich 3 px `--accent`. Nicht gewählt: `--muted`, 400.
- **Durchstreich-Markierung:** eine Linie von links unten nach rechts oben, 2 px, `--accent`, in einem 24 × 24-Feld mittig über der Zahl (umgesetzt als `linear-gradient` mit harten Übergängen, `background-size: 24px 24px`, mittig, ohne Wiederholung).
- **Kopfzeile jeder Seite:** links Titel bzw. „Abbrechen“ (mit Pfeil nach links), rechts Zusatz; darunter Linie 2 px.

### 3.4 Tab-Leiste
Fünf reine Textbeschriftungen ohne Icons: „Home“, „Pfad“, „Missionen“, „Statistik“, „Spiele“. Oben eine Linie 2 px `--text`. Schrift 13 px; aktiv: `--text`, 700, darüber ein Balken 3 px `--accent` über die Breite des Eintrags; sonst `--muted`, 400. Höhe 52 px plus sicherer Bereich.

### 3.5 Home

Von oben nach unten:
1. **Kopfzeile:** links „Oche“ (`--font-narrow` 24 px), rechts Datum `Do 17.12.` (Wochentag zweibuchstabig, Tag und Monat zweistellig; `--font-mono` 13 px `--muted`) und Nebenknopf „Einstellungen“ (öffnet das Einstellungsblatt).
2. **Serie:** Raster mit zwei Spalten (`auto` und Rest, Abstand 18 px, unten bündig).
   - Links `currentStreak` in `--font-narrow` 150 px, Zeilenhöhe 0,8.
   - Rechts untereinander, jeweils mit Haarlinie darüber: „Tage in Folge“ (17 px 600), Zeile „Rekord“ mit `longestStreak` rechtsbündig in Mono, Zeile „Gesamt“ mit `trainingDays` rechtsbündig in Mono, Statuszeile.
   - Statuszeile: „Heute erledigt“ in `--text` 600 mit einem 10 × 10-Quadrat in `--text` davor, wenn `isDailyDoneToday`, sonst „Heute offen“ in `--accent` 700 mit einem Quadrat in `--accent`.
3. **Monatskalender** des aktuellen Monats:
   - Kopf: links Monat und Jahr („Dezember 2026“, 15 px 700), rechts „/ = Tageschallenge geschafft“ (Mono 11 px `--muted`).
   - Zeile mit „Mo“ bis „So“ (Mono 11 px `--muted`), darunter ein Raster mit 7 Spalten, Montag zuerst, Zellen 34 px hoch mit Haarlinie oben, Leerzellen vor dem 1. und nach dem letzten Tag, unten eine Haarlinie.
   - Zellen: Tage aus `countedDays` bekommen die Durchstreich-Markierung und Gewicht 600. Heute bekommt einen Rahmen 2 px `--text` innen (`box-shadow: inset`). Tage nach heute in `--faint`.
4. **Pfad** (Linie 2 px darüber): Beschriftung „Pfad“ (13 px 600 `--muted`), darunter „Level {n} · {Kapitelname}“ (17 px 700) und der Aufgabentitel des Levels (15 px). Rechts der Nebenknopf „Weiter“: startet das aktuelle Level (Abschnitt 5). Sind alle 500 Level geschafft: Text „Alle 500 Level geschafft“, kein Knopf.
5. **Tageschallenge** (Linie 2 px darüber): Beschriftung „Tageschallenge“ (13 px 600 `--muted`), Optionswahl der vier Stufen, Titel der Aufgabe (`--font-narrow` 30 px) mit der Kategorie rechts daneben (Mono 13 px `--muted`), Hauptknopf „Training starten“ bzw. „Nochmal spielen“.

Home darf scrollen; die Tab-Leiste bleibt fest.

### 3.6 Session-Bildschirm
1. Kopfzeile: links „Abbrechen“, rechts der Name des Modus (15 px 700).
2. Aufgabenzeile: Titel (`--font-narrow` 30 px) links, `progressText` rechts bzw. darunter (Mono 13 px `--muted`).
3. Inhaltsbereich (füllt den Platz, scrollt bei Bedarf, steht beim Öffnen und nach jeder Aufnahme unten), je nach Kontext:
   - **`scoring`:** Tabelle „Nr.“ | „Punkte“ | „Schnitt“. Eine Zeile je Aufnahme (Schnitt nach dieser Aufnahme, eine Nachkommastelle). Darunter die laufende Zeile: Hintergrund `--key`, oben und unten Linie 2 px `--text`, Nummer fett, Eingabe in `--accent` 24 px mit einem senkrechten Strich 2 × 22 px dahinter. Bei Score-Training folgen leere Zeilen bis zur Gesamtzahl, Ziffern und Striche in `--faint`.
   - **`checkout`:** Tabelle „Nr.“ | „Punkte“ | „Rest“, laufende Zeile wie oben. Bust steht als „Bust“ in der Spalte Punkte.
   - **`target`:** links ein großer Zielname (`--font-narrow` 48 px), darunter drei Quadrate 10 × 10 für die Darts der laufenden Aufnahme (gefüllt `--text` = geworfen, sonst Rahmen 1 px).
   - **`x01`** und **`cricket`:** siehe Abschnitt 6.
4. Zeile über dem Tastenblock: links die Optionswahl „Summe“ / „Pfeile“ (nur bei Modi mit `inputModes` `['sum', 'darts']`), rechts Nebenknopf „Rückgängig“ mit Pfeil-Icon.
5. Tastenblock von Rand zu Rand: Fläche `--text` mit 1 px Abstand zwischen den Tasten, darunter 28 px Rand in `--text`.

### 3.7 Tastenblöcke

**Summe:**
- Reihe 1: fünf Schnelltasten „26“, „41“, „45“, „81“, „85“ (46 px hoch, `--key-alt`, Mono 15 px 600).
- Darunter ein Raster 4 × 4, Tasten 64 px hoch:
  - Reihe 1: „7“, „8“, „9“, „60“
  - Reihe 2: „4“, „5“, „6“, „100“
  - Reihe 3: „1“, „2“, „3“, „140“
  - Reihe 4: Löschtaste (Icon, `aria-label` „Ziffer löschen“), „0“, „OK“, „180“
- Ziffern: `--key`, `--font-text` 24 px 600. Schnellwerte rechts: `--key-alt`, Mono 17 px 600. Löschtaste: `--key-alt`. „OK“: `--accent`, Schrift `--on-accent` 20 px 800.
- Verhalten unverändert aus Stufe 1.

**Pfeile:**
- Reihe 1: zwei Umschalter „Double“ und „Triple“ (52 px hoch). Aktiv: `--text` mit Schrift `--on-text`; inaktiv: `--key`.
- Raster 5 × 4 mit „1“ bis „20“, 60 px hoch, `--key`, Zahl 24 px 600. Bei aktivem Double oder Triple steht unter der Zahl der Wert in Mono 13 px 600 `--accent`.
- Letzte Reihe mit 3 Tasten: „25“ (mit Wert „50“ darunter bei Double; bei Triple deaktiviert), „Daneben“, „Rückgängig“ (20 px bzw. 15 px 600).
- Verhalten unverändert aus Stufe 1. Der Nebenknopf „Rückgängig“ aus 3.6 entfällt bei diesem Block.

**Treffer:**
- Zwei Tasten nebeneinander, 120 px hoch: „Treffer“ (`--text`, Schrift `--on-text`, 24 px 700) und „Daneben“ (`--key`, 24 px 700).
- Verhalten unverändert.

**Cricket:** siehe 6.2.

### 3.8 Weitere Bildschirme
- **Spiele:** Liste von Zeilen mit Haarlinien: Name (`--font-narrow` 24 px), Beschreibung (15 px `--muted`), rechts Nebenknopf „Starten“. Einstellungen im Blatt als Optionswahl.
- **Statistik:** siehe Abschnitt 4.
- **Ergebnis:** Überschrift „Geschafft“ bzw. „Beendet“ (`--font-narrow` 48 px), `resultText` (20 px 600), ggf. „Serie: {n} Tage“ (15 px `--muted`), Hauptknopf „Fertig“. Bei `kind: 'level'` mit Erfolg und Level < 500 zusätzlich über „Fertig“ der Hauptknopf „Nächstes Level“, „Fertig“ wird dann Nebenknopf.
- **Dialog-Blatt:** Fläche `--bg`, oben Linie 2 px `--text`, Titel 20 px 800, Text 15 px. Knöpfe: `primary` = Hauptknopf-Stil ohne Pfeil (48 px), `secondary` = Rahmen 1 px `--text`, `danger` = Fläche `--accent` mit Schrift `--on-accent`. Halbtransparente Fläche dahinter wie in Stufe 1.
- **Einstellungen:** Optionswahl „System“ / „Hell“ / „Dunkel“, Nebenknöpfe „Daten sichern“ und „Daten laden“, „Version 2.0.0“, Knopf „Schließen“.

## 4. Statistik-Verlauf

### 4.1 Logik
- `dates.js`: neue Funktion `weekStart(day: string): string` – der Montag der Woche, berechnet über `Date.UTC` und `getUTCDay()`.
- `stats.js`: neue Funktion `weeklyStats(visits, today, weeks = 8)` liefert ein Array mit `weeks` Einträgen, älteste zuerst, die letzte Woche ist die von `today`:

```js
{ weekStart: 'YYYY-MM-DD', average: number | null, hitRate: number | null }
```

- Werte jeder Woche: `computeStats` angewendet auf die Aufnahmen mit `weekStart(visit.day) === weekStart` dieser Woche.

### 4.2 Diagramm (`js/ui/chart.js`)
`lineChart({ values, labels, format })` gibt ein `<svg>`-Element zurück (Breite 100 %, `viewBox` 0 0 350 140):
- Zeichenfläche: x von 16 bis 334, y von 24 bis 112; 8 Punkte in gleichem Abstand.
- y-Skala: kleinster bis größter Wert ohne `null`; sind alle gleich oder gibt es nur einen Wert, liegt er bei y = 68.
- Linie 2 px `--text` nur zwischen direkt benachbarten Werten ohne `null`; Punkte als Kreise mit Radius 3 in `--text`.
- Der letzte Wert ohne `null`: Kreis mit Radius 5 in `--accent`, darüber der Wert mit `format` (Mono 13 px 600).
- Unten eine Haarlinie bei y = 120, darunter die Beschriftungen (Mono 11 px `--muted`): Datum des Montags als „7.12.“.
- Gibt es keinen Wert: statt des Diagramms der Text „Noch keine Daten in den letzten 8 Wochen.“ (15 px `--muted`).

### 4.3 Statistik-Seite
1. Kopfzeile „Statistik“.
2. Ohne Aufnahmen: nur „Noch keine Würfe. Starte die Tageschallenge auf Home.“
3. Kennzahlen als Raster mit 2 Spalten und Haarlinien (keine Kacheln): je Zelle Bezeichnung (13 px `--muted`) und Wert (`--font-narrow` 30 px). Reihenfolge wie in Stufe 1.
4. Abschnitt „Verlauf“ (Linie 2 px darüber): „3-Dart-Durchschnitt“ (15 px 700) mit Diagramm (Format „52,8“), darunter „Trefferquote“ mit Diagramm (Format „46,0 %“).
5. Abschnitt „Genauigkeit“ wie in Stufe 1; Balken 6 px hoch, Füllung `--text`, Hintergrund `--line`, ohne Rundung.

## 5. Level-Pfad

### 5.1 Logik (`js/logic/levels.js`)

```js
export const CHAPTERS = [
  { name: 'Erster Wurf', size: 20 },
  { name: 'Hobbykeller', size: 25 },
  { name: 'Vereinsheim', size: 30 },
  { name: 'Kreisliga', size: 35 },
  { name: 'Bezirksliga', size: 40 },
  { name: 'Landesliga', size: 45 },
  { name: 'Turnierreise', size: 50 },
  { name: 'Bühnenluft', size: 55 },
  { name: 'Nationalteam', size: 60 },
  { name: 'Halbfinale', size: 65 },
  { name: 'Weltspitze', size: 75 }
];
export const LEVEL_COUNT = 500;
export const LEVEL_ROTATION = ['hit-target', 'min-visit', 'checkout', 'streak-visits'];
```

`range(from, to, step = 1)` (exportiert) liefert alle Zahlen von `from` bis `to` einschließlich. `LEVEL_TABLE` hat einen Eintrag je Kapitel, in dieser Reihenfolge; `rests` ist immer ohne `BOGEY_THREE_DARTS` zu bilden:

| Kapitel | `targets` | `count` | `min` (min-visit) | `streakMin`, `streakCount` | `rests` |
| --- | --- | --- | --- | --- | --- |
| 1 | `S20`, `S19`, `S18`, `S17`, `S16` | 5 | 26 | 20, 2 | gerade Zahlen 2–20 |
| 2 | `S1`–`S20` | 6 | 41 | 26, 3 | gerade Zahlen 22–40 |
| 3 | `D20`, `D16`, `D10`, `D8` | 3 | 45 | 26, 4 | 21–40 |
| 4 | `D1`–`D20` | 4 | 60 | 41, 3 | 41–60 |
| 5 | `T20`, `T19` | 3 | 60 | 41, 4 | 61–80 |
| 6 | `T20`, `T19`, `T18`, `T17` | 4 | 81 | 45, 5 | 81–100 |
| 7 | `D1`–`D20` | 6 | 85 | 60, 3 | 81–110 |
| 8 | `T15`–`T20` | 5 | 100 | 60, 4 | 101–120 |
| 9 | `B` | 6 | 100 | 60, 5 | 121–140 |
| 10 | `T20`, `T19`, `T18` | 8 | 120 | 60, 7 | 141–160 |
| 11 | `T20`, `T19` | 12 | 140 | 64, 9 | 161–170 |

`levelInfo(n)` für n von 1 bis 500:
- Kapitel über die Summe der `size`-Werte: Level 1–20 Kapitel 1, 21–45 Kapitel 2 usw.
- `mode = LEVEL_ROTATION[(n - 1) % 4]`
- `rng = mulberry32(fnv1a('level|' + n))`
- Parameter aus dem Kapiteleintrag:
  - `hit-target`: `{ target: pick(targets, rng), count }`
  - `min-visit`: `{ min }`
  - `checkout`: `{ rest: pick(rests, rng) }`
  - `streak-visits`: `{ min: streakMin, count: streakCount }`
- Rückgabe: `{ level: n, chapter, chapterName, indexInChapter, chapterSize, mode, params: { ...parameter, level: n }, title: MODES[mode].title(params), category: CATEGORY_LABELS[mode] }` (Kapitel und Index ab 1).

`completedLevels(sessions): Set<number>` sammelt `params.level` aus Sessions mit `kind: 'level'` und `completed: true`.

`currentLevel(sessions): number` ist das kleinste n von 1 bis 500, das nicht in `completedLevels` ist; sind alle geschafft: 500.

`isUnlocked(n, sessions)` ist `true` bei `n <= currentLevel(sessions)`.

### 5.2 Spielen
Ein Level startet eine Session `kind: 'level'`, `mode` und `params` aus `levelInfo(n)`. Gespielt wird mit den Modi aus Stufe 1, ohne Änderung. Ein geschafftes Level kann man nochmal spielen; das ändert am Fortschritt nichts.

### 5.3 Pfad-Seite
1. Kopfzeile „Pfad“, rechts „{Anzahl geschafft} von 500“ (Mono 13 px `--muted`).
2. Kapitelwahl: links Knopf „‹“ (`aria-label` „Vorheriges Kapitel“), Mitte „Kapitel {k} · {Name}“ (17 px 700) und darunter „{geschafft im Kapitel} von {Größe} geschafft“ (Mono 13 px `--muted`), rechts Knopf „›“ (`aria-label` „Nächstes Kapitel“). Knöpfe 44 × 44, am ersten bzw. letzten Kapitel deaktiviert. Beim Öffnen ist das Kapitel des aktuellen Levels gewählt.
3. Liste aller Level des Kapitels, je Zeile 56 px mit Haarlinie: Levelnummer (Mono 15 px, 48 px breit), Titel (15 px) und Kategorie (13 px `--muted`), rechts der Status:
   - geschafft: Durchstreich-Markierung über der Levelnummer, rechts „geschafft“ (Mono 13 px `--muted`); Tipp auf die Zeile öffnet das Blatt „Level {n} nochmal spielen?“ mit „Abbrechen“ und „Spielen“
   - aktuell: Zeile mit Hintergrund `--key`, rechts Knopf „Starten“ (Fläche `--text`, Schrift `--on-text`, 40 px hoch)
   - gesperrt: Text in `--faint`, rechts „gesperrt“, nicht antippbar
4. Beim Öffnen wird die Zeile des aktuellen Levels in die Mitte gescrollt.

## 6. Spiele

Die Liste auf der Seite Spiele hat jetzt diese Reihenfolge:

| Name | Beschreibung | Einstellungen im Blatt |
| --- | --- | --- |
| „X01“ | „301 oder 501, Double-Out, allein oder gegen einen Gast.“ | „301“ / „501“; „1 Leg“ / „Best of 3“ / „Best of 5“; „Allein“ / „Gegen Gast“ |
| „Cricket“ | „20 bis 15 und Bull schließen, allein oder gegen einen Gast.“ | „Allein“ / „Gegen Gast“ |
| „Bob's 27“ | „Alle Doppel der Reihe nach. Wer nichts trifft, verliert Punkte.“ | keine |
| „Around the Clock“ | wie Stufe 1 | wie Stufe 1 |
| „Score-Training“ | wie Stufe 1 | wie Stufe 1 |
| „Zufalls-Checkout“ | wie Stufe 1 | wie Stufe 1 |

Standard im Blatt: „501“, „1 Leg“, „Allein“. Werte: `start` 301 oder 501; `legsToWin` 1, 2 oder 3; `players` 1 oder 2.

Der `Status` aus Stufe 1 bekommt zwei Felder, die alle Modi setzen (bisherige Modi mit `null`): `player` (wer als Nächstes wirft, 0 oder 1) und `board` (Anzeigedaten des Modus). Vergleicht ein Test aus Stufe 1 den ganzen Status, ergänze dort nur diese beiden Felder mit `null`.

### 6.1 X01 (`mode: 'x01'`, `context: 'x01'`, `inputModes: ['sum', 'darts']`, Titel „X01“)

**Regeln:**
- Jeder Spieler startet jedes Leg mit `start` Punkten; Double-Out wie in Stufe 1 (`evaluateCheckoutDarts`, Bust-Regeln), kein Double-In.
- Leg L (ab 0) beginnt Spieler `L % players`. In einem Leg werfen die Spieler abwechselnd je eine Aufnahme.
- Ein Leg endet mit der Aufnahme mit `checkout: true`; ihr `player` gewinnt das Leg.
- Das Spiel endet, sobald ein Spieler `legsToWin` Legs hat.

**Aufnahmen bauen** – wie Kontext `checkout` in Stufe 1, Abschnitt 6, mit diesen Unterschieden:
- `restBefore` = Rest des werfenden Spielers zu Beginn der Aufnahme.
- `checkoutAttempt = canCheckout(restBefore, 3)`.
- `player` und `leg` aus dem Status vor der Aufnahme.
- **Summe:**
  - Eingabe = Rest und `canCheckout(Rest, 3)` → Checkout-Dialog mit „Kein Doppel, Bust“ wie in 2.4.
  - Eingabe = Rest, aber kein Checkout möglich → Bust.
  - Eingabe > Rest oder Rest − Eingabe = 1 → Bust.
  - Die Doppel-Frage mit „0“ bis „3“ kommt nur bei `checkoutAttempt`; sonst ist `doubleAttempts` `null`.
- **Pfeile:** wie Kontext `checkout`; `doubleAttempts` aus `evaluateCheckoutDarts`.

**Status:**
- `rest` = Rest des Spielers, der als Nächstes wirft.
- `board = { start, legsToWin, players, leg, legsWon: [a, b], rests: [r0, r1], dartsInLeg: [d0, d1], averages: [s0, s1] }`. Bei einem Spieler sind die zweiten Werte 0. Durchschnitt je Spieler über alle Aufnahmen des Spiels, `null` ohne Darts.
- `progressText`:
  - allein: „Leg {leg + 1} · Rest {rest} · {dartsInLeg} Darts“
  - zu zweit: „Leg {leg + 1} · {Name} wirft“
- **Ende allein:** `success: true`, `result` = alle Darts des Spiels. `resultText`: „{start} in {Darts} Darts“ bei `legsToWin` 1, sonst „{legsToWin} Legs in {Darts} Darts“.
- **Ende zu zweit:** `success` = Spieler 0 hat gewonnen, `result` = Legs von Spieler 0. `resultText`: „Gewonnen {a}:{b}“ bzw. „Verloren {a}:{b}“.

**Anzeige (Inhaltsbereich des Session-Bildschirms):**
- Kopf mit einer Spalte je Spieler: Name (15 px 700), Rest (`--font-narrow` 48 px), „Legs {n} · Schnitt {x}“ (Mono 13 px `--muted`). Unter dem Namen des Spielers, der wirft, ein Balken 3 px `--accent`.
- Darunter eine Tabelle des laufenden Legs:
  - allein: „Nr.“ | „Punkte“ | „Rest“
  - zu zweit: „Nr.“ | „Ich“ | „Gast“ (eine Zeile je Runde, Bust als „Bust“)
- Die laufende Eingabe steht in der Zeile bzw. Zelle des werfenden Spielers, markiert wie in 3.6.

### 6.2 Cricket (`mode: 'cricket'`, `context: 'cricket'`, `inputModes: ['cricket']`, Titel „Cricket“)

**Regeln:**
- Zahlen in dieser Reihenfolge: `CRICKET_NUMBERS = [20, 19, 18, 17, 16, 15, 25]`.
- Ein Dart auf eine dieser Zahlen bringt so viele Marken wie sein Multiplikator (Bull: 1 Marke für 25, 2 für 50). Andere Felder und „Daneben“ bringen nichts.
- 3 Marken schließen eine Zahl. Marken über 3 hinaus zählen zu zweit als Punkte (Zahlenwert je Marke, Bull 25), solange der Gegner diese Zahl noch nicht geschlossen hat. Allein gibt es keine Punkte.
- Zu zweit werfen die Spieler abwechselnd je eine Aufnahme (bis zu 3 Darts), Spieler 0 beginnt.
- **Ende allein:** sobald alle 7 Zahlen geschlossen sind; `success: true`, `result` = Darts, `resultText` „Alles zu in {Darts} Darts“.
- **Ende zu zweit:** sobald ein Spieler alle 7 Zahlen geschlossen hat und mindestens so viele Punkte hat wie der Gegner. `success` = Spieler 0 hat gewonnen, `result` = 1 bei Sieg, sonst 0. `resultText`: „Gewonnen {p0}:{p1}“ bzw. „Verloren {p0}:{p1}“.
- Endet das Spiel mitten in einer Aufnahme, wird die laufende Aufnahme sofort gespeichert.

**Aufnahmen:** `inputMode: 'cricket'`; Darts `{ target: null, segment, multiplier, points: dartPoints(...), hit: null }`; `total: null`; nach 3 Darts oder am Spielende speichern. Rückgängig wie bei Pfeilen in Stufe 1.

**Status:**
- `board = { players, marks: [[7 Werte], [7 Werte]], points: [p0, p1], dartsInVisit }`. Marken nicht über 3 hinaus gespeichert.
- `progressText`:
  - allein: „{Darts} Darts · offen: {Anzahl offener Zahlen}“
  - zu zweit: „{Name} wirft · {p0}:{p1}“

**Anzeige:**
- Tabelle mit 7 Zeilen „20“ bis „15“ und „Bull“ (`--font-narrow` 24 px) und einer Spalte je Spieler. Kopf: Name und Punkte (zu zweit).
- Marken als Inline-SVG 22 × 22, Linie 2 px `--text`: 1 = ein Schrägstrich, 2 = ein Kreuz, 3 = ein Kreuz in einem Kreis.
- Ist eine Zahl bei allen Spielern geschlossen, ist ihre Zeile in `--faint`.
- Unter dem Namen des Spielers, der wirft, ein Balken 3 px `--accent`.
- Darunter die laufende Aufnahme als drei Felder („T20“, „S19“, „–“).

**Tastenblock Cricket (`js/ui/pads/cricket-pad.js`):**
- Reihe 1: drei Umschalter „Single“, „Double“, „Triple“ (Single ist Standard und nach jedem Dart wieder gewählt; Stil wie die Umschalter beim Block Pfeile).
- Raster 3 × 2: „20“, „19“, „18“, „17“, „16“, „15“, je 64 px hoch.
- Letzte Reihe: „Bull“ (bei Triple deaktiviert), „Daneben“, „Rückgängig“.
- Der Nebenknopf „Rückgängig“ aus 3.6 entfällt bei diesem Block.

### 6.3 Bob's 27 (`mode: 'bobs'`, `context: 'target'`, `inputModes: ['hits']`, Titel „Bob's 27“)

**Regeln:**
- Stand beginnt bei 27. Runden 1 bis 21 mit den Zielen `D1` bis `D20`, dann `DB`.
- Je Runde 3 Darts. Jeder Treffer bringt den Wert des Doppels (Dn = 2 × n, `DB` = 50). Kein Treffer in der Runde: der Wert wird einmal abgezogen.
- Eine Runde zählt erst, wenn ihre Aufnahme 3 Darts hat.
- **Ende:** nach Runde 21 oder sobald der Stand 0 oder weniger ist. `success` = alle 21 Runden gespielt und Stand > 0. `result` = Stand.
- `resultText`: „Endstand {Stand}“ bzw. „Abgestürzt in Runde {r}“.

**Status:** `target` = Ziel der laufenden Runde, `player: null`, `board = { score, round }`; `progressText` „Ziel: {Anzeigename} · Stand {score} · Runde {round} von 21“.

## 7. Missionen

### 7.1 Logik (`js/logic/missions.js`)
`computeMissions(sessions, visits)` liefert 48 Einträge `{ id, type, tier, title, value, goal, done }`, berechnet nur aus den Daten (kein eigener Speicher). Es zählen nur Aufnahmen mit `player` 0.

```js
export const TIERS = ['bronze', 'silber', 'gold', 'platin'];
export const TIER_LABELS = { bronze: 'Bronze', silber: 'Silber', gold: 'Gold', platin: 'Platin' };
```

| type | Titel (Vorlage) | Wert | Bronze | Silber | Gold | Platin |
| --- | --- | --- | --- | --- | --- | --- |
| `doubles` | „{n} Doubles treffen“ | Darts mit Ziel `D…`/`DB` und `hit === true`, plus Aufnahmen mit `inputMode: 'sum'` und `checkout: true` | 50 | 250 | 1000 | 5000 |
| `triples` | „{n} Triples treffen“ | Darts mit Ziel `T…` und `hit === true` | 40 | 200 | 800 | 4000 |
| `daily` | „{n} Tageschallenges schaffen“ | Sessions `kind: 'daily'`, `completed: true` | 10 | 50 | 150 | 365 |
| `streak` | „Serie von {n} Tagen“ | `longestStreak` | 7 | 30 | 100 | 365 |
| `darts` | „{n} Darts werfen“ | Summe `dartsThrown` | 1000 | 10000 | 50000 | 200000 |
| `checkouts` | „{n} Checkouts“ | Aufnahmen mit `checkout: true` | 10 | 100 | 500 | 2000 |
| `levels` | „{n} Level im Pfad“ | Größe von `completedLevels` | 20 | 100 | 250 | 500 |
| `tons` | „{n}× 100 oder mehr“ | Aufnahmen mit `context` `scoring`/`x01` und `total >= 100` | 10 | 100 | 500 | 2000 |
| `max` | „{n}× 180“ | Aufnahmen mit `context` `scoring`/`x01` und `total === 180` | 1 | 10 | 50 | 180 |
| `legs` | „{n} X01-Legs gewinnen“ | Aufnahmen mit `context: 'x01'` und `checkout: true` | 5 | 50 | 200 | 1000 |
| `cricket` | „{n} Cricket-Spiele beenden“ | Sessions `mode: 'cricket'` mit `result !== null` | 5 | 25 | 100 | 300 |
| `bobs` | „Bob's 27 {n}× durchspielen“ | Sessions `mode: 'bobs'` mit `completed: true` | 1 | 10 | 50 | 100 |

- `id` = `type + '-' + tier`.
- `{n}` mit Tausenderpunkt („1.000“).
- `done` = `value >= goal`.
- Reihenfolge: nach Stufe (Bronze zuerst), innerhalb der Stufe in der Reihenfolge der Tabelle.

### 7.2 Missionen-Seite
1. Kopfzeile „Missionen“, rechts „{erledigt} von 48“ (Mono 13 px `--muted`).
2. Je Stufe ein Abschnitt mit Linie 2 px darüber: Name der Stufe (17 px 800) und rechts „{erledigt} / 12“ (Mono 13 px).
3. Je Mission eine Zeile mit Haarlinie: Titel (15 px), rechts „{min(value, goal)} / {goal}“ (Mono 13 px). Darunter ein Balken 4 px (Füllung `--text`, Hintergrund `--line`). Erledigte Missionen: Durchstreich-Markierung links vor dem Titel in einem 24-px-Feld, rechts „erledigt“ in Mono 13 px `--accent` statt der Zahlen, Balken voll.

## 8. Tests (Node-Test-Runner, wie Stufe 1)

Kurzschreibweise für Darts wie in Stufe 1.

**dates.test.js** (ergänzen)
- `weekStart('2026-12-17')` → `'2026-12-14'`, `weekStart('2026-12-14')` → `'2026-12-14'`, `weekStart('2026-12-20')` → `'2026-12-14'`, `weekStart('2027-01-01')` → `'2026-12-28'`

**stats.test.js** (ergänzen)
- Aufnahmen mit `player: 1` ändern keine Kennzahl.
- `average` enthält `x01`-Aufnahmen.
- `weeklyStats`: 8 Einträge, älteste zuerst; eine Woche ohne Aufnahmen hat `average: null` und `hitRate: null`; Werte einer Woche mit Daten von Hand ausgerechnet.

**levels.test.js** (neu)
- Summe der Kapitelgrößen = 500.
- `levelInfo(1).chapter` = 1, `levelInfo(20).chapter` = 1, `levelInfo(21)` Kapitel 2 mit `indexInChapter` 1, `levelInfo(425)` Kapitel 10 mit `indexInChapter` 65, `levelInfo(426)` Kapitel 11 mit `indexInChapter` 1, `levelInfo(500)` Kapitel 11 mit `indexInChapter` 75.
- Modus-Rotation: Level 1 `hit-target`, 2 `min-visit`, 3 `checkout`, 4 `streak-visits`, 5 `hit-target`.
- Für alle 500 Level: Parameter stammen aus der Tabelle des Kapitels; jeder Checkout-Rest erfüllt `canCheckout(rest, 3)`; zweimal aufgerufen gleiche Ergebnisse.
- Kapitel 11 hat genau die Reste 161, 164, 167, 170.
- `currentLevel`: ohne Sessions 1; mit geschafften Leveln 1, 2, 4 → 3; eine nicht geschaffte Level-Session zählt nicht.

**modes.test.js** (ergänzen)
- X01 allein, 501, 1 Leg, Summen 180, 180, 141 (letzte mit `checkout: true`, `dartsThrown: 3`) → done, `success`, `result` 9, `resultText` „501 in 9 Darts“.
- X01 Bust: Rest 32, Aufnahme mit `bust: true` → Rest bleibt 32.
- X01 zu zweit, 301, 1 Leg: Ich 100, Gast 60, Ich 100, Gast 60, Ich 101 mit `checkout: true` → done, `success`, „Gewonnen 1:0“.
- X01 zu zweit, Best of 3: Leg 2 beginnt Spieler 1 (`status.player` = 1 nach dem ersten Leg).
- Cricket allein: T20 T19 T18 / T17 T16 T15 / DB S25 → done nach 8 Darts, `result` 8.
- Cricket zu zweit: Ich T20 T20 S0 → Punkte Ich 60, Gast 0; danach `status.player` = 1.
- Cricket zu zweit: Ein Spieler mit allen Zahlen geschlossen, aber weniger Punkten → nicht done.
- Bob's 27: 21 Runden mit je 1 Treffer → `success`, `result` 497.
- Bob's 27: 5 Runden ohne Treffer → done nach Runde 5, `success: false`, `result` −3, „Abgestürzt in Runde 5“.
- Bob's 27: eine Aufnahme mit 2 Darts zählt noch nicht als Runde.

**missions.test.js** (neu)
- 48 Einträge, `id`s eindeutig, Reihenfolge wie in 7.1.
- 50 Doppeltreffer → `doubles-bronze` done, `doubles-silber` nicht.
- Titel: „1.000 Darts werfen“, „1× 180“, „Bob's 27 1× durchspielen“.
- Aufnahmen von `player: 1` zählen nicht.

## 9. Neue und geänderte Dateien

Neu: `js/logic/levels.js`, `js/logic/missions.js`, `js/ui/chart.js`, `js/ui/pads/cricket-pad.js`, `js/ui/screens/path.js` (ersetzt den Platzhalter Pfad), `js/ui/screens/missions.js` (ersetzt den Platzhalter Missionen), `fonts/…` (Abschnitt 3.1), `tests/levels.test.js`, `tests/missions.test.js`, `docs/auftrag-2.md`.

Geändert: `css/app.css`, `js/main.js`, `js/logic/dates.js`, `js/logic/stats.js`, `js/logic/streak.js`, `js/logic/modes.js`, alle Bildschirme und Pads, `sw.js`, `package.json`, `README.md` (Stufe 2 und `docs/auftrag-2.md` erwähnen).

`js/ui/screens/placeholder.js` wird gelöscht, wenn ihn kein Bildschirm mehr nutzt.

## 10. Wo Stufe 1 offen lässt, gilt
- Die Pfad-Zeile auf Home und die Pfad-Seite starten Level mit dem Ursprungs-Tab Pfad bzw. Home; nach „Fertig“ geht es dorthin zurück.
- „Nächstes Level“ auf dem Ergebnis-Bildschirm startet sofort `levelInfo(n + 1)`.
- Bei X01 und Cricket zu zweit gilt die Optionswahl „Summe“ / „Pfeile“ für beide Spieler.

## 11. Schritte und Commits

1. Design-Grundlage: Schriften, Farben, Grundregeln, Tab-Leiste, Dialog-Blatt, alle drei bestehenden Tastenblöcke im neuen Stil. Keine Logik ändern. Commit „Stufe 2, Schritt 1: Design Spielbericht“.
2. Logik Statistik: `weekStart`, Filter `player`, `x01` im Durchschnitt, `weeklyStats`, mit Tests. Commit „Stufe 2, Schritt 2: Statistik-Logik“.
3. Logik Pfad: `levels.js` mit Tests. Commit „Stufe 2, Schritt 3: Level-Logik“.
4. Logik Spiele: X01, Cricket, Bob's 27 in `modes.js`, Status-Felder `player` und `board`, mit Tests. Commit „Stufe 2, Schritt 4: Spiel-Logik“.
5. Logik Missionen: `missions.js` mit Tests. Commit „Stufe 2, Schritt 5: Missionen-Logik“.
6. Bildschirme: Home mit Kalender und Pfad-Zeile, Statistik mit Verlauf, Pfad-Seite, Missionen-Seite, Ergebnis, Einstellungen. Commit „Stufe 2, Schritt 6: Bildschirme“.
7. Spiele: Spiele-Liste, Einstellungsblätter, Session-Anzeigen für X01 und Cricket, Cricket-Tastenblock, Bob's 27, Checkout-Dialog mit „Kein Doppel, Bust“. Commit „Stufe 2, Schritt 7: Spiele“.
8. Version 2.0.0, `APP_SHELL`, `README.md`. Commit „Stufe 2, Schritt 8: Version 2.0.0“.
9. Abnahme nach Abschnitt 12, gefundene Fehler beheben. Commit „Stufe 2, Schritt 9: Abnahme“.

## 12. Abnahme-Checkliste

1. `npm test` läuft ohne Fehler, alle Tests aus Stufe 1 inklusive.
2. Die Browser-Konsole zeigt auf keinem Bildschirm Fehler.
3. Daten aus Stufe 1 (vorher exportierte Sicherung) werden nach dem Import unverändert angezeigt; Serie und Statistik stimmen.
4. Die App lädt die Schriften auch ohne Netz (offline nach einmaligem Laden).
5. In Hell und Dunkel entsprechen alle Farben der Tabelle in 3.2; es gibt keine Schatten, Verläufe (außer der Durchstreich-Markierung) und keine runden Pillenformen.
6. Die Tab-Leiste zeigt nur Text, der aktive Tab hat den roten Balken.
7. Home zeigt Serie, Monatskalender mit durchgestrichenen Tagen der Tageschallenge, Pfad-Zeile und Tageschallenge; „Weiter“ startet das aktuelle Level.
8. Statistik zeigt beide Verlaufsdiagramme; ohne Daten den Hinweistext; Lücken ohne Daten unterbrechen die Linie.
9. Pfad: Kapitelwahl funktioniert, das aktuelle Level ist markiert und mittig, gesperrte Level sind nicht antippbar, ein geschafftes Level lässt sich nochmal spielen. Nach einem geschafften Level ist das nächste freigeschaltet und „Nächstes Level“ startet es.
10. X01 allein und gegen Gast mit 301/501 und allen Leg-Einstellungen bis zum Ergebnis gespielt, in Summe und in Pfeilen; Bust und „Kein Doppel, Bust“ funktionieren.
11. Cricket allein und gegen Gast bis zum Ergebnis gespielt; Marken und Punkte stimmen mit den Regeln in 6.2 überein.
12. Bob's 27 einmal bis zum Ende und einmal bis zum Absturz gespielt.
13. Aufnahmen des Gasts erscheinen nicht in Statistik und Missionen.
14. Missionen zeigen 48 Einträge in 4 Stufen; Fortschritt und „erledigt“ stimmen mit 7.1 überein.
15. Version 2.0.0 steht in den Einstellungen, `CACHE_NAME` ist `oche-2.0.0`, alle neuen Dateien stehen in `APP_SHELL`.
16. Kein Text der Oberfläche weicht von diesem Auftrag oder von Stufe 1 ab.
