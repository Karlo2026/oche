# Auftrag: Dart-Trainings-App „Oche“ – Ausbaustufe 2

Ausbaustufe 1 ist gebaut und abgenommen. Dieser Auftrag baut darauf auf und ist vollständig.

## 0. Arbeitsregeln (zuerst lesen, gelten immer)

1. Lies `docs/auftrag.md` (Stufe 1) und diese Datei vollständig, bevor du etwas änderst. Alles aus Stufe 1 gilt weiter, außer wo diese Datei es ausdrücklich ändert. Bei einem Widerspruch gilt diese Datei.
2. Halte dich wörtlich an Dateinamen, Funktionsnamen, Werte, Farben, Regeln und UI-Texte. UI-Texte stehen in „Anführungszeichen“ und werden exakt so übernommen (ohne die Anführungszeichen).
3. Füge nichts hinzu, was hier nicht verlangt ist: keine Bibliotheken, keine Frameworks, kein Build-Schritt, keine zusätzlichen Funktionen, keine Animationen, keine Emojis.
4. Ist etwas unklar, fehlt etwas, weicht ein Dateiname ab oder widerspricht sich etwas: halte an und frag nach. Rate nicht.
5. Bestehende Funktionen aus Stufe 1 bleiben erhalten. Alle Tests aus Stufe 1 bleiben grün; ein bestehender Test wird nur geändert, wo diese Datei eine Regel ändert, und dann steht das beim Schritt.
6. Arbeite die Schritte in Abschnitt 11 in genau dieser Reihenfolge ab. Nach jedem Schritt: `npm test`, Fehler beheben, committen (Commit-Text steht beim Schritt), `git push`.
7. Code-Stil wie in Stufe 1: Bezeichner Englisch, Kommentare und UI-Texte Deutsch, JSDoc für jede exportierte Funktion, kleine Module mit einer Aufgabe, keine doppelte Logik, kein toter Code.
8. Module unter `js/logic/` bleiben reine Funktionen ohne Zugriff auf `window`, `document`, `localStorage`, `indexedDB` oder die aktuelle Uhrzeit.
9. Kopiere diese Datei unverändert nach `docs/auftrag-2.md`, falls sie dort noch nicht liegt.
10. Am Ende gehst du die Abnahme-Checkliste (Abschnitt 12) Punkt für Punkt durch und meldest je Punkt „erfüllt“ oder „nicht erfüllt“ mit Begründung.

## 1. Umfang

**Ausbaustufe 2 enthält genau:**
- A. neues Design „Scheibe“ für die ganze App mit fünf wählbaren Farbschemata, Standard „Papier“ (Abschnitt 3)
- B. Statistik-Verlauf der letzten 8 Wochen (Abschnitt 4)
- C. Level-Pfad mit 500 Leveln in 11 Kapiteln (Abschnitt 5)
- D. Spiele X01, Cricket und Bob's 27 (Abschnitt 6)
- E. Missionen mit 48 Abzeichen (Abschnitt 7)

**Nicht in Ausbaustufe 2 (nicht bauen):** DartBot, Shanghai, Halve-It, 121 Checkout, Checkout-Wege, Freezes, Sprachausgabe, Mitteilungen, Kopfrechnen-Quiz, Trainingsplan, Online-Sync, Kamera.

## 2. Änderungen an Bestehendem

### 2.1 Version
- Version überall auf `2.0.0`: `package.json`, `CACHE_NAME = 'oche-2.0.0'` in `sw.js`, Text „Version 2.0.0“ in den Einstellungen.
- Alle neuen Dateien (auch die Schriftdateien) kommen in `APP_SHELL`.

### 2.2 Einstellungen
- Neuer Wert `colorScheme`, erlaubt `'papier'`, `'lavendel'`, `'kreide'`, `'ozean'`, `'tafel'`. Standardwerte jetzt: `{ theme: 'system', dailyLevel: 'beginner', inputMode: 'sum', colorScheme: 'papier' }`. Ein fehlender oder ungültiger Wert wird wie in Stufe 1 durch den Standard ersetzt.
- `main.js` setzt beim Start und bei jeder Änderung das Attribut `data-scheme` am `<html>` auf `colorScheme`. `data-theme` funktioniert weiter wie in Stufe 1.
- Die beiden `theme-color`-Metas aus Stufe 1 werden durch ein einziges `<meta name="theme-color">` ohne `media` ersetzt. `main.js` setzt dessen `content` auf den berechneten Wert von `--bg` (`getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()`):
  - beim Start
  - nach jeder Änderung von Farbschema oder Darstellung
  - bei einer Änderung von `prefers-color-scheme`

### 2.3 Datenformen (Erweiterungen, keine neue Datenbank-Version)
Die IndexedDB bleibt Version 1. Neue Felder sind optional; fehlt ein Feld in alten Daten, gilt der Standardwert.

**Session**
- `kind`: zusätzlich `'level'`.
- `mode`: zusätzlich `'x01'`, `'cricket'`, `'bobs'`.
- Bei `kind: 'level'` enthält `params` zusätzlich `level` (1 bis 500); das Feld `level` der Session bleibt `null`.

**Aufnahme (Visit)**
- `context`: zusätzlich `'x01'` und `'cricket'`.
- `inputMode`: zusätzlich `'cricket'`.
- neu `player: 0 | 1` – 0 = „Ich“, 1 = „Gast“. Standard 0.
- neu `leg: number` – nur bei X01, Leg-Nummer ab 0. Standard 0.

Konstante in `js/logic/modes.js`: `export const PLAYER_NAMES = ['Ich', 'Gast'];`

### 2.4 Statistik und Serie nur für „Ich“
- `computeStats(visits)` und `trainingDays(visits)` werten nur Aufnahmen mit `(visit.player ?? 0) === 0` aus.
- `average` nutzt Aufnahmen mit `context` `'scoring'` **oder** `'x01'` (bisher nur `'scoring'`). Den Test aus Stufe 1 entsprechend erweitern.
- Alle übrigen Regeln aus Stufe 1, Abschnitt 5.8, bleiben.

### 2.5 Checkout-Dialog bei Summen-Eingabe
Im Dialog „Ausgecheckt! Mit wie vielen Darts?“ kommt ein vierter Knopf hinzu: „Kein Doppel, Bust“ (Stil `secondary`). Er speichert die Aufnahme als Bust (`bust: true`, `total: 0`, `checkout: false`, `dartsThrown: 3`). Danach kommt die Doppel-Frage mit „0“ bis „3“, wenn die Aufnahme ein Checkout-Versuch ist. Das gilt für Kontext `checkout` und `x01`.

## 3. Design „Scheibe“

Freundlich und rund: weiche Flächen statt Rahmen, Kapselknöpfe, eine runde Schrift, die Serie als Ring aus 20 Segmenten wie der Doppelring einer Dartscheibe. Die Farben kommen vollständig aus dem gewählten Farbschema.

### 3.1 Schrift (lokal, für den Offline-Betrieb)
Lade die Dateien einmalig mit `npm pack @fontsource/nunito`, entpacke das Paket außerhalb des Repos und kopiere genau diese Dateien. Das Paket kommt nicht in `package.json`.

| Datei im Paket | Ziel |
| --- | --- |
| `files/nunito-latin-600-normal.woff2` | `fonts/nunito-600.woff2` |
| `files/nunito-latin-700-normal.woff2` | `fonts/nunito-700.woff2` |
| `files/nunito-latin-800-normal.woff2` | `fonts/nunito-800.woff2` |
| `files/nunito-latin-900-normal.woff2` | `fonts/nunito-900.woff2` |

Lege den Lizenztext des Pakets als `fonts/LICENSE-nunito.txt` dazu. Fehlt eine Datei unter diesem Namen: anhalten und fragen.

In `css/app.css` per `@font-face` mit `font-display: swap` als Familie `"Nunito"` einbinden. Grundschrift der ganzen App: `font-family: "Nunito", system-ui, sans-serif;` mit `font-variant-numeric: tabular-nums`.

### 3.2 Farbschemata
Die Farbtabelle aus Stufe 1, Abschnitt 8.1, entfällt. Alle Farben kommen aus diesen Variablen, übernommen **exakt** als dieser CSS-Block in `css/app.css`. Alle Text-Farbpaare darin haben einen Kontrast von mindestens 4,5 : 1 (vorab geprüft).

```css
:root[data-scheme="papier"] {
  --bg: #F4F1EA;
  --surface: #FFFFFF;
  --soft: #E9E4D8;
  --text: #1E1D1B;
  --muted: #65615A;
  --line: #DDD7CB;
  --track: #DDD7CB;
  --accent: #2F6B4F;
  --on-accent: #FFFFFF;
  --accent-ink: #2F6B4F;
  --danger: #B3362B;
}
:root[data-scheme="papier"][data-theme="dark"] {
  --bg: #161514;
  --surface: #22201E;
  --soft: #2C2926;
  --text: #F1EEE8;
  --muted: #A39E94;
  --line: #34312D;
  --track: #3A3631;
  --accent: #5FA37F;
  --on-accent: #161514;
  --accent-ink: #7FBF9C;
  --danger: #F07563;
}
:root[data-scheme="lavendel"] {
  --bg: #E0C8FE;
  --surface: #F3E8FF;
  --soft: #D5B2FF;
  --text: #261736;
  --muted: #4A3560;
  --line: #C7A6F2;
  --track: #C7A6F2;
  --accent: #5D258B;
  --on-accent: #FFFFFF;
  --accent-ink: #5D258B;
  --danger: #8E0F24;
}
:root[data-scheme="lavendel"][data-theme="dark"] {
  --bg: #1E1428;
  --surface: #2E1C41;
  --soft: #3F2956;
  --text: #F5EEFF;
  --muted: #C9B5E0;
  --line: #4A3560;
  --track: #4A3560;
  --accent: #D7B6FF;
  --on-accent: #1E1428;
  --accent-ink: #D7B6FF;
  --danger: #FF7A8A;
}
:root[data-scheme="kreide"] {
  --bg: #FFFFFF;
  --surface: #F4F3F0;
  --soft: #EDECE8;
  --text: #141414;
  --muted: #5F5F5F;
  --line: #D9D9D9;
  --track: #E0DEDA;
  --accent: #C8102E;
  --on-accent: #FFFFFF;
  --accent-ink: #C8102E;
  --danger: #C8102E;
}
:root[data-scheme="kreide"][data-theme="dark"] {
  --bg: #121212;
  --surface: #1E1E1E;
  --soft: #262626;
  --text: #F1F0EC;
  --muted: #A3A3A3;
  --line: #333333;
  --track: #3A3A3A;
  --accent: #FF5A69;
  --on-accent: #121212;
  --accent-ink: #FF6B78;
  --danger: #FF6B78;
}
:root[data-scheme="ozean"] {
  --bg: #F2F5F9;
  --surface: #FFFFFF;
  --soft: #E3EAF3;
  --text: #14202E;
  --muted: #556274;
  --line: #D3DCE7;
  --track: #D3DCE7;
  --accent: #2457C5;
  --on-accent: #FFFFFF;
  --accent-ink: #2457C5;
  --danger: #B3261E;
}
:root[data-scheme="ozean"][data-theme="dark"] {
  --bg: #0F1620;
  --surface: #18212D;
  --soft: #22303F;
  --text: #EEF2F7;
  --muted: #9AA7B8;
  --line: #2A3646;
  --track: #2E3B4C;
  --accent: #7FA6FF;
  --on-accent: #0F1620;
  --accent-ink: #8FB2FF;
  --danger: #FF7A70;
}
:root[data-scheme="tafel"] {
  --bg: #F7F5EE;
  --surface: #FFFFFF;
  --soft: #ECE8DC;
  --text: #1A1814;
  --muted: #5C574D;
  --line: #DCD6C8;
  --track: #DCD6C8;
  --accent: #1A1814;
  --on-accent: #F2B705;
  --accent-ink: #7A5C00;
  --danger: #B3362B;
}
:root[data-scheme="tafel"][data-theme="dark"] {
  --bg: #0F0F0F;
  --surface: #1E1E1E;
  --soft: #262626;
  --text: #F2F0EA;
  --muted: #A19E97;
  --line: #2E2E2E;
  --track: #333333;
  --accent: #F2B705;
  --on-accent: #0F0F0F;
  --accent-ink: #F2B705;
  --danger: #FF6B6B;
}
@media (prefers-color-scheme: dark) {
  :root[data-scheme="papier"]:not([data-theme]) {
    --bg: #161514;
    --surface: #22201E;
    --soft: #2C2926;
    --text: #F1EEE8;
    --muted: #A39E94;
    --line: #34312D;
    --track: #3A3631;
    --accent: #5FA37F;
    --on-accent: #161514;
    --accent-ink: #7FBF9C;
    --danger: #F07563;
  }
  :root[data-scheme="lavendel"]:not([data-theme]) {
    --bg: #1E1428;
    --surface: #2E1C41;
    --soft: #3F2956;
    --text: #F5EEFF;
    --muted: #C9B5E0;
    --line: #4A3560;
    --track: #4A3560;
    --accent: #D7B6FF;
    --on-accent: #1E1428;
    --accent-ink: #D7B6FF;
    --danger: #FF7A8A;
  }
  :root[data-scheme="kreide"]:not([data-theme]) {
    --bg: #121212;
    --surface: #1E1E1E;
    --soft: #262626;
    --text: #F1F0EC;
    --muted: #A3A3A3;
    --line: #333333;
    --track: #3A3A3A;
    --accent: #FF5A69;
    --on-accent: #121212;
    --accent-ink: #FF6B78;
    --danger: #FF6B78;
  }
  :root[data-scheme="ozean"]:not([data-theme]) {
    --bg: #0F1620;
    --surface: #18212D;
    --soft: #22303F;
    --text: #EEF2F7;
    --muted: #9AA7B8;
    --line: #2A3646;
    --track: #2E3B4C;
    --accent: #7FA6FF;
    --on-accent: #0F1620;
    --accent-ink: #8FB2FF;
    --danger: #FF7A70;
  }
  :root[data-scheme="tafel"]:not([data-theme]) {
    --bg: #0F0F0F;
    --surface: #1E1E1E;
    --soft: #262626;
    --text: #F2F0EA;
    --muted: #A19E97;
    --line: #2E2E2E;
    --track: #333333;
    --accent: #F2B705;
    --on-accent: #0F0F0F;
    --accent-ink: #F2B705;
    --danger: #FF6B6B;
  }
}
```

Bedeutung der Variablen:

| Variable | Verwendung |
| --- | --- |
| `--bg` | Seitenfläche, Tab-Leiste |
| `--surface` | Tasten, Kacheln, Listenzeilen, Eingabefelder |
| `--soft` | Flächen (Panels), Spur der Optionswahl, runde Symbolknöpfe |
| `--text` | Schrift, Rahmen von Zweitknöpfen, gewählte Option |
| `--muted` | Nebentexte |
| `--line` | gestrichelte leere Felder, Haarlinien |
| `--track` | leere Ringsegmente, Hintergrund von Balken |
| `--accent` | Fläche des Hauptknopfs und von „OK“, „Treffer“, aktiven Umschaltern |
| `--on-accent` | Schrift auf `--accent` |
| `--accent-ink` | Akzentfarbe für Schrift, Linien, Ringsegmente, Rahmen |
| `--danger` | Fehlertexte, Knopfstil `danger` |

Die Variablen `--surface`, `--text`, `--muted`, `--line`, `--accent`, `--on-accent`, `--danger` aus Stufe 1 behalten ihren Namen; die Werte kommen nur noch aus dem Block oben.

Namen der Farbschemata in der Oberfläche: `papier` „Papier“, `lavendel` „Lavendel“, `kreide` „Kreide“, `ozean` „Ozean“, `tafel` „Tafel“.

### 3.3 Grundregeln
- **Schrift:**
  - Größen nur 11, 12, 13, 15, 17, 20, 24, 28, 30, 44, 48 und 76 px.
  - Gewichte nur 600, 700, 800 und 900.
  - Titel 900, Beschriftungen 700 oder 800, Nebentexte 600.
- **Eckenradius:** Flächen 20 px, Tasten, Kacheln und Listenzeilen 16 px, Knöpfe, Optionswahl, Chips und Umschalter als Kapsel (`border-radius: 999px`). Keine Schatten, keine Verläufe, keine Emojis.
- **Abstände:** Seitenrand 20 px (plus `env(safe-area-inset-*)`), Abstand zwischen Blöcken 16 px, Innenabstand von Flächen 18 px.
- **Fläche:** Hintergrund `--soft`, kein Rahmen.
- **Hauptknopf:** Kapsel, 52 px hoch, volle Breite, Fläche `--accent`, Schrift `--on-accent` 17 px 800, Text mittig.
- **Zweitknopf:** wie Hauptknopf, aber ohne Fläche, Rahmen 2 px `--text`, Schrift `--text`.
- **Kleine Knöpfe:** Haupt- und Zweitknopf gibt es auch 40 px hoch mit 16 px Innenabstand seitlich, Schrift 15 px 800.
- **Optionswahl (alle Segment-Schalter):** Spur `--soft` mit 3 px Innenabstand und 3 px Abstand zwischen den Optionen, Optionen gleich breit und 38 px hoch, Schrift 15 px. Gewählt: Fläche `--text`, Schrift `--bg` 800. Nicht gewählt: ohne Fläche, Schrift `--muted` 700.
- **Stufenwahl auf Home (Chips):** Kapseln 36 px hoch, 9 px Innenabstand seitlich, Schrift 13 px, 6 px Abstand, Umbruch erlaubt. Gewählt: Fläche `--text`, Schrift `--bg` 800. Nicht gewählt: Fläche `--bg`, Schrift `--muted` 700.
- **Icons:** Inline-SVG, 24 × 24, Linie 2 px, runde Enden, `stroke="currentColor"`, keine Füllung.
- **Zeichen „erledigt“:** Kreis 20 px mit Fläche `--accent-ink`, darin ein Haken mit Linie 2,4 px in `--bg`.
- **Zeichen „offen“:** Kreis 20 px ohne Fläche, Rand 2 px `--muted`.

### 3.4 Tab-Leiste
Fläche `--bg`, fünf Einträge „Home“, „Pfad“, „Missionen“, „Statistik“, „Spiele“ mit den Icons aus Stufe 1 (22 px) über der Beschriftung (11 px). Aktiv: Icon in einer Kapsel 56 × 30 mit Fläche `--soft`, Beschriftung `--text` 800. Sonst: `--muted` 700. Mindestens 44 px hoch, darunter der sichere Bereich.

### 3.5 Home
Von oben nach unten, Home darf scrollen:

1. **Kopfzeile:** links „Oche“ (28 px 900), rechts runder Knopf 44 × 44 mit Fläche `--soft` und Zahnrad-Icon (`aria-label` „Einstellungen“), öffnet die Einstellungen.
2. **Serienring**, mittig, SVG 240 × 240, `role="img"`, `aria-label` „Die letzten 20 Tage, {x} davon mit geschaffter Tageschallenge“:
   - 20 Segmente als Bögen: Mittelpunkt (120, 120), Radius 104, Linie 22 px, `stroke-linecap: butt`.
   - Segment k (0 bis 19) läuft von −90 + k · 18 + 1,2 Grad bis −90 + (k + 1) · 18 − 1,2 Grad (im Uhrzeigersinn, 0 Grad = 3 Uhr) und steht für den Tag heute − 19 + k. Das Segment von heute endet also links neben 12 Uhr.
   - Farbe: `--accent-ink`, wenn der Tag in `countedDays` liegt, sonst `--track`.
   - In der Mitte: `currentStreak` (76 px 900) und darunter „Tage Serie“ (17 px 700 `--muted`).
3. **Status**, mittig, 14 px unter dem Ring: „Heute erledigt“ (17 px 800 `--accent-ink`) mit dem Zeichen „erledigt“ davor, wenn `isDailyDoneToday`, sonst „Heute offen“ (17 px 800 `--muted`) mit dem Zeichen „offen“ davor.
4. **Zahlen**, mittig: „Längste Serie: {n}“ und „Trainingstage insgesamt: {n}“ (15 px 600 `--muted`, 18 px Abstand, Umbruch erlaubt).
5. **Fläche Pfad:**
   - Zeile: links „Pfad“ (15 px 800), rechts „Kapitel {k} · {Name}“ (15 px 700 `--muted`).
   - Darunter „Level {n}“ (24 px 900) und der Aufgabentitel des Levels (15 px 700).
   - Zweitknopf „Weiter“ startet das aktuelle Level (Abschnitt 5).
   - Sind alle 500 Level geschafft: „Alle 500 Level geschafft“ (17 px 800), kein Knopf.
6. **Fläche Tageschallenge:**
   - Zeile: links „Tageschallenge“ (15 px 800), rechts die Kategorie (15 px 700 `--muted`).
   - Stufenwahl als Chips, Titel der Aufgabe (30 px 900).
   - Vor dem Schaffen der Hauptknopf „Starten“, danach der Zweitknopf „Nochmal spielen“.

### 3.6 Session-Bildschirm
1. **Kopfzeile:** links „Abbrechen“ (17 px 700 `--accent-ink`), Mitte Name des Modus (17 px 800).
2. **Aufgabenfläche:**
   - links Titel (20 px 900) und darunter `progressText` (15 px 600 `--muted`)
   - rechts bei Kontext `checkout` „Rest“ (13 px 700 `--muted`) über dem Rest (44 px 900); bei Kontext `scoring` „Schnitt“ über dem Durchschnitt der Session (44 px 900, „–“ ohne Aufnahmen); bei `target`, `x01` und `cricket` nichts
3. **Bei Kontext `target`:** mittig der Anzeigename von `status.target` (48 px 900) und darunter drei Kreise 12 px für die Darts der laufenden Aufnahme (geworfen: Fläche `--text`, sonst Rand 2 px `--line`).
4. **Zeile mit Optionswahl** „Summe“ / „Pfeile“ (184 px breit, nur bei Modi mit `inputModes` `['sum', 'darts']`) und rechts bei Kontext `scoring`, `checkout` und `x01` „Letzte“ (13 px 700 `--muted`) mit den letzten 5 Summen als Chips (Kapsel 32 px hoch, Fläche `--soft`, 15 px 800, neueste links, Bust als „Bust“; bei `x01` nur die des werfenden Spielers im laufenden Leg).
5. **Anzeige der laufenden Eingabe:**
   - Summe: Feld 64 px hoch, Fläche `--surface`, Eckenradius 16 px, Eingabe 48 px 900 mittig, leer „0“ in `--muted`; Fehlertext aus Stufe 1 darunter in `--danger` 15 px 700.
   - Pfeile: drei Felder 56 px hoch, Eckenradius 16 px (geworfen: Fläche `--text`, Schrift `--bg` 24 px 900; leer: Rand 2 px gestrichelt `--line`, „–“ in `--muted`), rechts „Summe“ (13 px 700 `--muted`) über der Summe (28 px 900). Bei Kontext `checkout` und `x01` steht rechts zusätzlich „Rest {n}“ für den Rest nach den bisherigen Darts.
6. **Der Tastenblock** am unteren Rand, darunter der sichere Bereich.

### 3.7 Tastenblöcke
Alle Tasten: Fläche `--surface`, Eckenradius 16 px, Schrift `--text`, 6 px Abstand.

**Summe:**
- Schnelltasten aus `QUICK_SUMS` als Raster 3 × 3, Kapseln 40 px hoch, 15 px 700.
- Ziffernblock 3 × 4 wie in Stufe 1, Tasten 52 px hoch, Ziffern 24 px 800. „⌫“ mit Fläche `--soft`. „OK“ mit Fläche `--accent`, Schrift `--on-accent` 20 px 900.
- Darunter kleiner Zweitknopf „Rückgängig“ über die volle Breite, mit Pfeil-zurück-Icon vor dem Text.

**Pfeile:**
- Zwei Umschalter „Double“ und „Triple“ als Kapseln 48 px hoch, 17 px 800. Aktiv: Fläche `--accent`, Schrift `--on-accent`. Inaktiv: Rand 2 px `--text`.
- Raster 5 × 4 mit „1“ bis „20“, Tasten 58 px hoch, Zahl 22 px 800. Bei aktivem Double oder Triple darunter der Wert in 12 px 800 `--accent-ink`.
- Letzte Reihe:
  - „25“ (mit „50“ darunter bei Double, bei Triple deaktiviert)
  - „Daneben“ (Fläche `--text`, Schrift `--bg` 17 px 800)
  - „Rückgängig“ (ohne Fläche, Rand 2 px `--text`, 15 px 800, mit Pfeil-zurück-Icon)

**Treffer:**
- Zwei Tasten nebeneinander, 150 px hoch, Eckenradius 20 px:
  - „Treffer“: Fläche `--accent`, Schrift `--on-accent` 24 px 800, Haken-Icon 40 px darüber
  - „Daneben“: Fläche `--surface`, Rand 2 px `--line`, 24 px 800, X-Icon 40 px darüber
- Darunter kleiner Zweitknopf „Rückgängig“ über die volle Breite.

**Cricket:** siehe 6.2.

Verhalten aller Blöcke unverändert aus Stufe 1.

### 3.8 Weitere Bildschirme
- **Seitentitel** (Statistik, Pfad, Missionen, Spiele): 28 px 900 oben links, 56 px unter dem oberen Rand.
- **Spiele:** je Spiel eine Fläche mit Name (20 px 900), Beschreibung (15 px 600 `--muted`) und kleinem Hauptknopf „Starten“ rechts unten. Einstellungen im Blatt als Optionswahl.
- **Ergebnis:**
  - mittig „Geschafft“ bzw. „Beendet“ (30 px 900), `resultText` (24 px 800), ggf. „Serie: {n} Tage“ (15 px 700 `--muted`), darunter Hauptknopf „Fertig“
  - bei `kind: 'level'` mit Erfolg und Level < 500 statt dessen Hauptknopf „Nächstes Level“ und darunter Zweitknopf „Fertig“
- **Dialog-Blatt:**
  - Fläche `--bg`, oben Eckenradius 20 px, Titel 20 px 900, Text 15 px 600, Knöpfe als Kapseln 48 px hoch
  - Knopfstile: `primary` wie Hauptknopf, `secondary` wie Zweitknopf, `danger` mit Fläche `--danger` und Schrift `--bg`
  - Fläche dahinter wie in Stufe 1
- **Einstellungen (Blatt):**
  1. „Darstellung“ (15 px 800) mit Optionswahl „System“ / „Hell“ / „Dunkel“.
  2. „Farbe“ (15 px 800) mit fünf Zeilen untereinander, eine je Farbschema in der Reihenfolge aus 3.2.
     - Je Zeile: 52 px hoch, Fläche `--surface`, Eckenradius 16 px. Links drei Kreise 20 px mit Rand 1 px `--line`, gefüllt mit `--bg`, `--soft` und `--accent` dieses Schemas in der gerade gültigen Darstellung. Dann der Name (17 px 800).
     - Die gewählte Zeile hat einen Rand 2 px `--accent-ink` und rechts das Zeichen „erledigt“.
     - Ein Tipp wechselt sofort.
     - Die Kreise lesen ihre Farben aus einem unsichtbaren Element mit `data-scheme` des Schemas.
  3. Kleine Zweitknöpfe „Daten sichern“ und „Daten laden“ nebeneinander.
  4. „Version 2.0.0“ (13 px 600 `--muted`).
  5. Hauptknopf „Schließen“.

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
- Linie 2,5 px `--accent-ink` mit runden Enden, nur zwischen direkt benachbarten Werten ohne `null`; Punkte als Kreise mit Radius 3 in `--accent-ink`.
- Der letzte Wert ohne `null`: Kreis mit Radius 6 in `--accent-ink`, darüber der Wert mit `format` (13 px 800 `--text`).
- Unten eine Linie 1 px `--line` bei y = 120, darunter die Beschriftungen (11 px 700 `--muted`): Datum des Montags als „7.12.“.
- Gibt es keinen Wert: statt des Diagramms der Text „Noch keine Daten in den letzten 8 Wochen.“ (15 px 600 `--muted`).

### 4.3 Statistik-Seite
1. Titel „Statistik“.
2. Ohne Aufnahmen: nur „Noch keine Würfe. Starte die Tageschallenge auf Home.“
3. Kennzahlen als Raster mit 2 Spalten, 10 px Abstand. Je Kachel: Fläche `--surface`, Eckenradius 16 px, Innenabstand 16 px, Wert (28 px 900) über der Bezeichnung (13 px 700 `--muted`). Reihenfolge wie in Stufe 1.
4. Fläche „Verlauf“ (Überschrift 17 px 900): „3-Dart-Durchschnitt“ (15 px 800) mit Diagramm (Format „52,8“), darunter „Trefferquote“ mit Diagramm (Format „46,0 %“).
5. Fläche „Genauigkeit“ (Überschrift 17 px 900): drei Zeilen wie in Stufe 1. Name 15 px 800, „{hits} von {attempts}“ 13 px 600 `--muted`, Prozent rechts 15 px 800, Balken als Kapsel 8 px (Spur `--track`, Füllung `--accent-ink`).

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
1. Titel „Pfad“, rechts daneben „{Anzahl geschafft} von 500“ (15 px 700 `--muted`).
2. **Fläche Kapitelwahl:**
   - links runder Knopf 44 × 44 mit Fläche `--surface` und „‹“ (`aria-label` „Vorheriges Kapitel“), rechts ebenso „›“ (`aria-label` „Nächstes Kapitel“); am ersten bzw. letzten Kapitel deaktiviert
   - in der Mitte: „Kapitel {k}“ (13 px 700 `--muted`), der Name (20 px 900) und „{geschafft im Kapitel} von {Größe} geschafft“ (13 px 600 `--muted`)
   - darunter ein Balken als Kapsel 8 px (Spur `--track`, Füllung `--accent-ink`)
   - Beim Öffnen ist das Kapitel des aktuellen Levels gewählt.
3. **Liste aller Level des Kapitels:** Zeilen mit Fläche `--surface`, Eckenradius 16 px, mindestens 64 px hoch, 14 px Innenabstand seitlich, 8 px Abstand. Links ein Kreis 40 px, Mitte Titel (15 px 800) über der Kategorie (13 px 600 `--muted`).
   - **geschafft:** Kreis mit Fläche `--accent-ink` und Haken in `--bg`. Ein Tipp auf die Zeile öffnet das Blatt „Level {n} nochmal spielen?“ mit „Abbrechen“ und „Spielen“.
   - **aktuell:** Zeile mit Rand 2 px `--accent-ink`. Kreis mit Rand 2 px `--accent-ink` und Levelnummer (15 px 900 `--accent-ink`). Rechts kleiner Hauptknopf „Starten“.
   - **gesperrt:** Kreis mit Fläche `--soft` und Levelnummer (15 px 800 `--muted`), Titel und Kategorie in `--muted`, rechts Schloss-Icon 18 px `--muted` mit `aria-label` „gesperrt“. Nicht antippbar.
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
  - Eingabe = Rest und `canCheckout(Rest, 3)` → Checkout-Dialog mit „Kein Doppel, Bust“ wie in 2.5.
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

**Anzeige** (zwischen Aufgabenfläche und Optionswahl): je Spieler eine Fläche nebeneinander mit Name (15 px 800), Rest (48 px 900) und „Legs {n} · Schnitt {x}“ (13 px 700 `--muted`). Die Fläche des Spielers, der wirft, hat einen Rand 2 px `--accent-ink`.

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

**Anzeige** (zwischen Aufgabenfläche und Tastenblock):
- Tabelle auf einer Fläche `--surface` mit Eckenradius 20 px: 7 Zeilen „20“ bis „15“ und „Bull“ (20 px 900), eine Spalte je Spieler.
- Kopf: Name (15 px 800) und zu zweit die Punkte (24 px 900). Der Kopf des Spielers, der wirft, in `--accent-ink` mit einer Kapsel 3 px `--accent-ink` darunter.
- Marken als Inline-SVG 22 × 22, Linie 2,4 px `--text`, runde Enden: 1 = ein Schrägstrich, 2 = ein Kreuz, 3 = ein Kreuz in einem Kreis. Ist eine Zahl bei allen Spielern geschlossen, sind ihre Zeile und Marken in `--muted`.
- Darunter die laufende Aufnahme als drei Felder wie bei Pfeilen in 3.6 („T20“, „S19“, „–“).

**Tastenblock Cricket (`js/ui/pads/cricket-pad.js`):**
- Reihe 1: drei Umschalter „Single“, „Double“, „Triple“ als Kapseln 48 px hoch (Stil wie Double/Triple beim Block Pfeile). Single ist Standard und nach jedem Dart wieder gewählt.
- Raster 3 × 2: „20“, „19“, „18“, „17“, „16“, „15“, Tasten 58 px hoch, 24 px 800.
- Letzte Reihe: „Bull“ (bei Triple deaktiviert), „Daneben“, „Rückgängig“ im Stil der letzten Reihe beim Block Pfeile.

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
1. Titel „Missionen“.
2. Fläche mit „{erledigt} von 48 Abzeichen“ (17 px 900) und einem Balken als Kapsel 10 px (Spur `--track`, Füllung `--accent`).
3. Je Stufe eine Überschrift: Name der Stufe (17 px 900), rechts „{erledigt} / 12“ (15 px 700 `--muted`).
4. Je Mission eine Zeile: Fläche `--surface`, Eckenradius 16 px, Innenabstand 14 px, 8 px Abstand.
   - Titel (15 px 800), rechts „{min(value, goal)} / {goal}“ (13 px 700 `--muted`), darunter ein Balken als Kapsel 6 px (Spur `--track`, Füllung `--accent-ink`).
   - Erledigte Missionen: Rand 2 px `--accent-ink`, statt der Zahlen ein Chip „erledigt“ (Kapsel 28 px hoch, Fläche `--accent`, Schrift `--on-accent` 13 px 900), Balken voll.

## 8. Tests (Node-Test-Runner, wie Stufe 1)

Kurzschreibweise für Darts wie in Stufe 1.

**dates.test.js** (ergänzen)
- `weekStart('2026-12-17')` → `'2026-12-14'`, `weekStart('2026-12-14')` → `'2026-12-14'`, `weekStart('2026-12-20')` → `'2026-12-14'`, `weekStart('2027-01-01')` → `'2026-12-28'`

**settings** (wenn `settings.js` in Stufe 1 einen Test hat, dort ergänzen; sonst keinen neuen Test)
- fehlendes oder unbekanntes `colorScheme` → `'papier'`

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

Neu:
- Logik: `js/logic/levels.js`, `js/logic/missions.js`
- Oberfläche: `js/ui/chart.js`, `js/ui/pads/cricket-pad.js`, `js/ui/screens/path.js` (ersetzt den Platzhalter Pfad), `js/ui/screens/missions.js` (ersetzt den Platzhalter Missionen)
- Schriften: `fonts/nunito-600.woff2`, `fonts/nunito-700.woff2`, `fonts/nunito-800.woff2`, `fonts/nunito-900.woff2`, `fonts/LICENSE-nunito.txt`
- Tests: `tests/levels.test.js`, `tests/missions.test.js`
- `docs/auftrag-2.md`

Geändert:
- `index.html` (theme-color), `css/app.css`
- `js/main.js`, `js/data/settings.js`
- `js/logic/dates.js`, `js/logic/stats.js`, `js/logic/streak.js`, `js/logic/modes.js`
- alle Bildschirme und Pads
- `sw.js`, `package.json`, `README.md` (Stufe 2 und `docs/auftrag-2.md` erwähnen)

`js/ui/screens/placeholder.js` wird gelöscht, wenn ihn kein Bildschirm mehr nutzt.

## 10. Wo Stufe 1 offen lässt, gilt
- Die Pfad-Fläche auf Home und die Pfad-Seite starten Level mit dem Ursprungs-Tab Home bzw. Pfad; nach „Fertig“ geht es dorthin zurück.
- „Nächstes Level“ auf dem Ergebnis-Bildschirm startet sofort `levelInfo(n + 1)`.
- Bei X01 und Cricket zu zweit gilt die Optionswahl „Summe“ / „Pfeile“ für beide Spieler.
- Das Farbschema wirkt auf alle Bildschirme, auch auf Dialoge und das Einstellungsblatt.

## 11. Schritte und Commits

1. Design-Grundlage: Schrift, Farbschemata, Einstellung `colorScheme` mit Auswahl in den Einstellungen, theme-color, Grundregeln, Tab-Leiste, Dialog-Blatt, alle drei bestehenden Tastenblöcke im neuen Stil. Keine andere Logik ändern. Commit „Stufe 2, Schritt 1: Design und Farbschemata“.
2. Logik Statistik: `weekStart`, Filter `player`, `x01` im Durchschnitt, `weeklyStats`, mit Tests. Commit „Stufe 2, Schritt 2: Statistik-Logik“.
3. Logik Pfad: `levels.js` mit Tests. Commit „Stufe 2, Schritt 3: Level-Logik“.
4. Logik Spiele: X01, Cricket, Bob's 27 in `modes.js`, Status-Felder `player` und `board`, mit Tests. Commit „Stufe 2, Schritt 4: Spiel-Logik“.
5. Logik Missionen: `missions.js` mit Tests. Commit „Stufe 2, Schritt 5: Missionen-Logik“.
6. Bildschirme: Home mit Serienring und Pfad-Fläche, Statistik mit Verlauf, Pfad-Seite, Missionen-Seite, Ergebnis, Einstellungen. Commit „Stufe 2, Schritt 6: Bildschirme“.
7. Spiele: Spiele-Liste, Einstellungsblätter, Anzeigen für X01 und Cricket, Cricket-Tastenblock, Bob's 27, Checkout-Dialog mit „Kein Doppel, Bust“. Commit „Stufe 2, Schritt 7: Spiele“.
8. Version 2.0.0, `APP_SHELL`, `README.md`. Commit „Stufe 2, Schritt 8: Version 2.0.0“.
9. Abnahme nach Abschnitt 12, gefundene Fehler beheben. Commit „Stufe 2, Schritt 9: Abnahme“.

## 12. Abnahme-Checkliste

1. `npm test` läuft ohne Fehler, alle Tests aus Stufe 1 inklusive.
2. Die Browser-Konsole zeigt auf keinem Bildschirm Fehler.
3. Daten aus Stufe 1 (vorher exportierte Sicherung) werden nach dem Import unverändert angezeigt; Serie und Statistik stimmen.
4. Die App lädt die Schrift auch ohne Netz (offline nach einmaligem Laden).
5. Beim ersten Start ist das Farbschema „Papier“ aktiv. Alle fünf Farbschemata lassen sich in den Einstellungen wählen, wirken sofort auf alle Bildschirme und bleiben nach Neuladen erhalten. Jedes funktioniert mit „Hell“, „Dunkel“ und „System“; die Werte entsprechen exakt dem CSS-Block in 3.2.
6. Die Statusleiste des iPhones (theme-color) folgt `--bg` nach jedem Wechsel.
7. Es gibt keine Schatten, Verläufe oder Emojis; Knöpfe, Chips und Umschalter sind Kapseln.
8. Home zeigt den Serienring mit 20 Segmenten (Segment von heute links neben 12 Uhr), Status, Zahlen, Pfad-Fläche und Tageschallenge; „Weiter“ startet das aktuelle Level.
9. Statistik zeigt beide Verlaufsdiagramme; ohne Daten den Hinweistext; Lücken ohne Daten unterbrechen die Linie.
10. Pfad:
    - Die Kapitelwahl funktioniert; das aktuelle Level ist markiert und mittig.
    - Gesperrte Level sind nicht antippbar; ein geschafftes Level lässt sich nochmal spielen.
    - Nach einem geschafften Level ist das nächste freigeschaltet, und „Nächstes Level“ startet es.
11. X01 allein und gegen Gast mit 301/501 und allen Leg-Einstellungen bis zum Ergebnis gespielt, in Summe und in Pfeilen; Bust und „Kein Doppel, Bust“ funktionieren.
12. Cricket allein und gegen Gast bis zum Ergebnis gespielt; Marken und Punkte stimmen mit den Regeln in 6.2 überein.
13. Bob's 27 einmal bis zum Ende und einmal bis zum Absturz gespielt.
14. Aufnahmen des Gasts erscheinen nicht in Statistik und Missionen.
15. Missionen zeigen 48 Einträge in 4 Stufen; Fortschritt und „erledigt“ stimmen mit 7.1 überein.
16. Version 2.0.0 steht in den Einstellungen, `CACHE_NAME` ist `oche-2.0.0`, alle neuen Dateien stehen in `APP_SHELL`.
17. Kein Text der Oberfläche weicht von diesem Auftrag oder von Stufe 1 ab.
