# Auftrag: Dart-Trainings-App „Oche“ – Ausbaustufe 1

Dieser Auftrag ist vollständig. Er legt Technik, Dateien, Datenmodell, Regeln, Texte, Tests und Abnahme verbindlich fest.

## 0. Arbeitsregeln (zuerst lesen, gelten immer)

1. Lies diesen Auftrag vollständig, bevor du die erste Datei anlegst.
2. Halte dich wörtlich an Dateinamen, Funktionsnamen, Werte, Regeln und UI-Texte aus diesem Auftrag. UI-Texte stehen in „Anführungszeichen“ und werden exakt so übernommen (ohne die Anführungszeichen).
3. Füge nichts hinzu, was hier nicht verlangt ist: keine Bibliotheken, keine Frameworks, kein Build-Schritt, keine zusätzlichen Funktionen, keine Animationen, keine Emojis, keine Platzhalter-Texte außer den hier genannten.
4. Ist etwas unklar, fehlt etwas oder widerspricht sich etwas: halte an und frag nach. Rate nicht und entscheide nichts selbst.
5. Arbeite die Schritte in Abschnitt 12 in genau dieser Reihenfolge ab. Nach jedem Schritt: `npm test` ausführen, Fehler beheben, committen (Commit-Text steht beim Schritt), dann `git push`.
6. Code-Stil: Bezeichner auf Englisch, Kommentare und UI-Texte auf Deutsch. Jede exportierte Funktion bekommt einen JSDoc-Kommentar mit Parametern und Rückgabewert. Kleine Module mit genau einer Aufgabe, keine doppelte Logik, kein toter Code, keine auskommentierten Code-Reste.
7. Module unter `js/logic/` sind reine Funktionen: Sie greifen nie auf `window`, `document`, `localStorage`, `indexedDB` oder die Uhrzeit (`Date.now()`, `new Date()` ohne Argument) zu. Datum und Zeit werden immer als Argument übergeben.
8. Am Ende gehst du die Abnahme-Checkliste (Abschnitt 13) Punkt für Punkt durch und meldest je Punkt „erfüllt“ oder „nicht erfüllt“ mit Begründung.

## 1. Ziel und Umfang

Eine Web-App (PWA) für Darttraining am echten Board. Eingabe ausschließlich per Hand. Läuft offline, speichert nur auf dem Gerät, wird über GitHub Pages ausgeliefert und auf dem iPhone über „Zum Home-Bildschirm“ wie eine App genutzt.

**Ausbaustufe 1 enthält genau:**
- PWA-Gerüst mit fünf Tabs: Home, Pfad, Missionen, Statistik, Spiele
- Tageschallenge mit vier Aufgabenvorlagen und vier Stufen
- drei Eingabearten: Summe, Pfeile, Treffer
- Spiele: Around the Clock, Score-Training, Zufalls-Checkout
- Serie (Streak) auf Home
- Statistik-Seite
- Einstellungen: Darstellung, Datensicherung (Export/Import)
- Tabs Pfad und Missionen nur als Platzhalter

**Nicht in Ausbaustufe 1 (nicht bauen):** X01-Match, Cricket, Bob's 27, Shanghai, Halve-It, 121 Checkout, DartBot, Level-Pfad, Missionen, Freezes, Sprachausgabe, Mitteilungen, Kamera, Online-Sync, Verlaufsdiagramme, Checkout-Wege.

## 2. Technik

- HTML, CSS und JavaScript (ES2022, ES-Module). Keine Abhängigkeiten zur Laufzeit, kein npm-Paket, kein Build.
- Tests mit dem eingebauten Test-Runner von Node.js (Version 20 oder neuer): `node --test`.
- Hosting: GitHub Pages aus dem Branch `main`, Ordner `/` (root). Die App liegt unter `https://karlo2026.github.io/oche/`. Deshalb sind **alle** Pfade relativ (`./…`), nie absolut (`/…`).
- Speicher: IndexedDB für Trainingsdaten, `localStorage` für Einstellungen.
- Zielgeräte: iPhone Safari (iOS 16.4 oder neuer) als Home-Bildschirm-App und aktuelle Desktop-Browser.

## 3. Dateistruktur (exakt so)

```
/.nojekyll                    leer
/index.html
/manifest.webmanifest
/sw.js
/package.json
/README.md
/css/app.css
/icons/icon-180.png
/icons/icon-192.png
/icons/icon-512.png
/tools/make-icons.mjs
/js/main.js                   Start, Router, Tab-Leiste
/js/logic/dates.js            Tages-Schlüssel und Datumsrechnung
/js/logic/random.js           fnv1a, mulberry32
/js/logic/darts.js            Ziele, Punkte, Summen- und Checkout-Regeln
/js/logic/modes.js            alle Trainingsmodi (Tagesaufgaben und Spiele)
/js/logic/daily.js            Auswahl der Tagesaufgabe
/js/logic/stats.js            Kennzahlen
/js/logic/streak.js           Serie
/js/data/db.js                IndexedDB
/js/data/settings.js          Einstellungen in localStorage
/js/data/backup.js            Export und Import
/js/ui/dom.js                 Helfer zum Erzeugen von Elementen
/js/ui/format.js              Zahlen- und Prozentformat
/js/ui/sheet.js               Dialog-Blatt von unten
/js/ui/pads/sum-pad.js
/js/ui/pads/darts-pad.js
/js/ui/pads/hits-pad.js
/js/ui/screens/home.js
/js/ui/screens/games.js
/js/ui/screens/stats.js
/js/ui/screens/placeholder.js
/js/ui/screens/session.js
/js/ui/screens/result.js
/js/ui/screens/settings.js
/tests/dates.test.js
/tests/random.test.js
/tests/darts.test.js
/tests/modes.test.js
/tests/daily.test.js
/tests/stats.test.js
/tests/streak.test.js
/docs/auftrag.md              diese Datei, unverändert lassen
```

`package.json` (exakt):

```json
{
  "name": "oche",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "icons": "node tools/make-icons.mjs"
  }
}
```

## 4. Begriffe und Zielcodes

- **Aufnahme:** bis zu 3 Darts eines Wurfdurchgangs.
- **Tag:** lokales Datum des Geräts als Text `YYYY-MM-DD`.
- **Zielcodes** (Text):

| Code | Bedeutung | Anzeigename | Treffer, wenn |
| --- | --- | --- | --- |
| `S1`–`S20` | Single einer Zahl | „Single 20“ | Segment = Zahl und Multiplikator = 1 |
| `D1`–`D20` | Doppel einer Zahl | „Doppel 16“ | Segment = Zahl und Multiplikator = 2 |
| `T1`–`T20` | Triple einer Zahl | „Triple 20“ | Segment = Zahl und Multiplikator = 3 |
| `N1`–`N20` | beliebiges Feld einer Zahl | „20“ | Segment = Zahl und Multiplikator ≥ 1 |
| `B` | Bull, 25 oder 50 | „Bull“ | Segment = 25 und Multiplikator ≥ 1 |
| `DB` | Bullseye, 50 | „Bullseye“ | Segment = 25 und Multiplikator = 2 |

- **Dart** in Pfeil-Eingabe: `segment` 0–20 oder 25 (0 = daneben), `multiplier` 0–3 (0 = daneben; bei 25 nur 1 oder 2).
- **Punkte eines Darts:** daneben = 0; Segment 25: Multiplikator 1 = 25, Multiplikator 2 = 50; sonst Segment × Multiplikator.

## 5. Reine Logik (`js/logic/`)

### 5.1 `dates.js`

- `dayKey(date: Date): string` – lokales Datum `YYYY-MM-DD` aus `getFullYear()`, `getMonth() + 1`, `getDate()`, zweistellig mit führender Null.
- `addDays(day: string, n: number): string` – rechnet mit `Date.UTC(y, m - 1, d)` und gibt wieder `YYYY-MM-DD` zurück (keine Zeitzonenfehler).
- `dayIndex(day: string): number` – Anzahl Tage seit `2026-01-01` (kann negativ sein), berechnet über `Date.UTC`.

### 5.2 `random.js` (exakt dieser Code)

```js
export function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}
```

### 5.3 `darts.js`

Konstanten (exakt):

```js
export const IMPOSSIBLE_SUMS = [163, 166, 169, 172, 173, 175, 176, 178, 179];
export const BOGEY_TWO_DARTS = [99, 102, 103, 105, 106, 108, 109];
export const BOGEY_THREE_DARTS = [159, 162, 163, 165, 166, 168, 169];
export const QUICK_SUMS = [26, 41, 45, 60, 81, 85, 100, 140, 180];
```

Funktionen:

- `dartPoints(segment, multiplier): number` – nach Abschnitt 4.
- `isHit(target, segment, multiplier): boolean` – nach der Zielcode-Tabelle.
- `targetLabel(target): string` – Anzeigename nach der Zielcode-Tabelle.
- `isValidVisitSum(total): boolean` – ganze Zahl von 0 bis 180 und nicht in `IMPOSSIBLE_SUMS`.
- `isDoubleFinish(rest): boolean` – `true` für 2, 4, …, 40 und 50.
- `canCheckout(rest, darts): boolean` – ob `rest` mit genau `darts` Darts (1, 2 oder 3) auschecken kann, letzter Dart ein Doppel (Bullseye zählt als Doppel):
  - 1 Dart: `isDoubleFinish(rest)`
  - 2 Darts: `2 ≤ rest ≤ 110` und `rest` nicht in `BOGEY_TWO_DARTS`
  - 3 Darts: `2 ≤ rest ≤ 170` und `rest` nicht in `BOGEY_THREE_DARTS`
- `evaluateCheckoutDarts(rest, darts): { outcome, total, doubleAttempts, dartsUsed }` – geht die Darts der Reihe nach durch (`darts` = Array von `{ segment, multiplier }`, höchstens 3):
  - Vor jedem Dart: Ist der aktuelle Rest ein Doppel-Finish (`isDoubleFinish`), zählt dieser Dart als Doppelversuch.
  - Neuer Rest = Rest − Punkte.
  - Neuer Rest = 0 und Dart ist ein Doppel (Multiplikator 2, auch Bullseye) → `outcome: 'checkout'`, Ende.
  - Neuer Rest < 0, neuer Rest = 1 oder neuer Rest = 0 ohne Doppel → `outcome: 'bust'`, `total: 0`, Ende.
  - Sonst weiter; nach dem letzten übergebenen Dart ohne Ende → `outcome: 'open'`.
  - `total` = Summe der Punkte (bei `bust` immer 0), `dartsUsed` = Anzahl ausgewerteter Darts.
- `dartTargetForRest(rest): string | null` – `'DB'` bei 50, `'D' + rest / 2` bei geradem Rest von 2 bis 40, sonst `null`.

### 5.4 Datenformen

**Session** (ein Training):

```js
{
  id: string,               // crypto.randomUUID()
  kind: 'daily' | 'game',
  mode: 'hit-target' | 'min-visit' | 'streak-visits' | 'checkout' | 'atc' | 'score' | 'random-checkout',
  level: 'beginner' | 'advanced' | 'pro' | 'expert' | null,  // nur bei kind 'daily'
  params: object,           // siehe 5.5
  day: string,              // Tag beim Start
  startedAt: string,        // ISO-Zeit
  endedAt: string | null,
  completed: boolean,       // Tagesaufgabe geschafft bzw. Spiel regulär beendet
  result: number | null     // siehe 5.5
}
```

**Aufnahme (Visit):**

```js
{
  id: string,
  sessionId: string,
  day: string,
  seq: number,               // 0, 1, 2, … innerhalb der Session
  inputMode: 'sum' | 'darts' | 'hits',
  context: 'scoring' | 'checkout' | 'target',
  total: number | null,      // Punkte der Aufnahme; null bei inputMode 'hits'; 0 bei Bust
  dartsThrown: number,       // 1 bis 3
  darts: Dart[],             // leer bei inputMode 'sum'
  bust: boolean,
  checkoutAttempt: boolean,  // true bei context 'checkout'
  checkout: boolean,
  doubleAttempts: number | null, // nur bei context 'checkout', sonst null
  restBefore: number | null, // nur bei context 'checkout', sonst null
  createdAt: string          // ISO-Zeit
}
```

**Dart:**

```js
{
  target: string | null,     // Zielcode oder null
  segment: number | null,    // null bei inputMode 'hits'
  multiplier: number | null, // null bei inputMode 'hits'
  points: number | null,     // null bei inputMode 'hits'
  hit: boolean | null        // null, wenn target null ist
}
```

### 5.5 `modes.js` – alle Trainingsmodi

Jeder Modus ist ein Objekt mit genau dieser Form:

```js
{
  id: string,
  context: 'scoring' | 'checkout' | 'target',
  inputModes: string[],          // erlaubte Eingabearten, erste = Standard
  title(params): string,
  evaluate(params, visits): Status
}
```

`evaluate` ist eine reine Funktion. Sie bekommt **alle** Aufnahmen der Session in `seq`-Reihenfolge, einschließlich einer laufenden, unvollständigen Aufnahme am Ende, und berechnet daraus den Zustand neu. Es gibt keinen anderen gespeicherten Zustand.

```js
Status = {
  done: boolean,
  success: boolean,
  progressText: string,
  target: string | null,  // nächstes Ziel bei context 'target', sonst null
  rest: number | null,    // Rest zu Beginn der nächsten Aufnahme bei context 'checkout', sonst null
  result: number | null,  // Ergebniswert, sobald done
  resultText: string      // Ergebnistext, sobald done, sonst ''
}
```

Exportiere `MODES` als Objekt mit den sieben Modi unter ihren `id`s. Die Modi im Einzelnen:

| id | context | inputModes | params | Titel |
| --- | --- | --- | --- | --- |
| `hit-target` | target | `['hits']` | `{ target, count }` | „Triff {count}× {Anzeigename}“ |
| `min-visit` | scoring | `['sum', 'darts']` | `{ min }` | „Wirf mindestens {min} Punkte in einer Aufnahme“ |
| `streak-visits` | scoring | `['sum', 'darts']` | `{ min, count }` | „Wirf {count}-mal hintereinander mindestens {min} Punkte“ |
| `checkout` | checkout | `['sum', 'darts']` | `{ rest }` | „Checke {rest} aus“ |
| `atc` | target | `['hits']` | `{ variant }` | „Around the Clock“ |
| `score` | scoring | `['sum', 'darts']` | `{ target, visits }` | „Score-Training“ |
| `random-checkout` | checkout | `['sum', 'darts']` | `{ rests }` | „Zufalls-Checkout“ |

Regeln je Modus (`hits` = Darts mit `hit === true`, `darts` = Summe `dartsThrown`, `visits` = Anzahl Aufnahmen):

**hit-target**
- Ziel jedes Darts ist `params.target`; `status.target` ist immer `params.target`.
- Fertig und geschafft, sobald `hits ≥ count`.
- `progressText`: „{hits} / {count} Treffer · {darts} Darts“
- `result` = darts; `resultText`: „Geschafft mit {darts} Darts“

**min-visit**
- Fertig und geschafft bei der ersten Aufnahme mit `total ≥ min`.
- `progressText`: „Aufnahmen: {visits} · Beste: {beste Summe oder –}“
- `result` = visits; `resultText`: „Geschafft in Aufnahme {visits}“

**streak-visits**
- Zähler „in Folge“: Aufnahme mit `total ≥ min` erhöht um 1, sonst zurück auf 0.
- Fertig und geschafft, sobald der Zähler `count` erreicht.
- `progressText`: „In Folge: {zähler} / {count} · Aufnahmen: {visits}“
- `result` = visits; `resultText`: „Geschafft nach {visits} Aufnahmen“

**checkout**
- Jede Aufnahme ist ein Versuch und beginnt bei `params.rest`. `rest` im Status ist immer `params.rest`.
- Fertig und geschafft bei der ersten Aufnahme mit `checkout === true`.
- `progressText`: „Rest {rest} · Versuch {visits + 1}“ (bei done: „Rest {rest} · Versuch {visits}“)
- `result` = visits; `resultText`: „Ausgecheckt im {visits}. Versuch“

**atc**
- Zielfolge nach `variant`:
  - `'all'`: `N1` … `N20`, dann `B`
  - `'doubles'`: `D1` … `D20`, dann `DB`
  - `'triples'`: `T1` … `T20`
- Ein Treffer setzt auf das nächste Ziel. Nach dem letzten Ziel: fertig, `success: true`.
- `progressText`: „Ziel: {Anzeigename} · Darts: {darts}“
- `result` = darts; `resultText`: „Geschafft mit {darts} Darts“

**score**
- `params.target` ist `'T20'` oder `'T19'`, `params.visits` ist 10 oder 20.
- Fertig nach `params.visits` Aufnahmen, `success: true`.
- Durchschnitt = Summe `total` ÷ Summe `dartsThrown` × 3.
- `progressText`: „Aufnahme {visits + 1} von {params.visits} · Schnitt {Durchschnitt oder –}“ (bei done: „Aufnahme {visits} von {params.visits} · Schnitt {Durchschnitt}“)
- `result` = Durchschnitt (ungerundet); `resultText`: „Durchschnitt {Durchschnitt mit einer Nachkommastelle}“

**random-checkout**
- `params.rests` ist ein Array mit 10 Resten. Aufnahme Nummer i (ab 0) ist ein Versuch auf `rests[i]`. `rest` im Status = `rests[visits]`.
- Fertig nach 10 Aufnahmen, `success: true`.
- `progressText`: „Rest {rest} · Aufgabe {visits + 1} von 10 · Ausgecheckt: {anzahl checkout}“ (bei done: „Ausgecheckt: {anzahl}“). Bei done ist `rest` `null`.
- `result` = Anzahl `checkout`; `resultText`: „{anzahl} von 10 ausgecheckt“

Zusätzliche Funktion in `modes.js`:

- `createRandomRests(seedText: string): number[]` – `rng = mulberry32(fnv1a(seedText))`; Kandidaten = alle Zahlen 2 bis 170 ohne `BOGEY_THREE_DARTS`; 10-mal `pick(kandidaten, rng)` (Wiederholungen erlaubt). Der Aufrufer übergibt als `seedText` die ISO-Startzeit der Session; das Ergebnis wird in `params.rests` gespeichert.

Zahlen in `progressText` und `resultText`: ganze Zahlen ohne Format; der Durchschnitt mit genau einer Nachkommastelle und Komma (z. B. „52,8“). `modes.js` darf dafür eine eigene kleine Funktion `formatAverage(value)` enthalten und exportieren; `js/ui/format.js` nutzt dieselbe Funktion (Import, keine Kopie).

### 5.6 `daily.js` – Tagesaufgabe

```js
export const LEVELS = ['beginner', 'advanced', 'pro', 'expert'];
export const LEVEL_LABELS = { beginner: 'Anfänger', advanced: 'Fortgeschritten', pro: 'Pro', expert: 'Experte' };
export const DAILY_ROTATION = ['hit-target', 'min-visit', 'streak-visits', 'checkout'];
export const CATEGORY_LABELS = { 'hit-target': 'Präzision', 'min-visit': 'Scoring', 'streak-visits': 'Konstanz', 'checkout': 'Checkout' };

export const DAILY_PARAMS = {
  'hit-target': {
    beginner: { targets: ['S20', 'S19', 'S18', 'S17', 'S16'], count: 10 },
    advanced: { targets: ['D20', 'D16', 'D10', 'D8'], count: 5 },
    pro:      { targets: ['T20', 'T19', 'T18'], count: 6 },
    expert:   { targets: ['T20', 'T19', 'T18'], count: 12 }
  },
  'min-visit': {
    beginner: { min: 41 }, advanced: { min: 60 }, pro: { min: 100 }, expert: { min: 140 }
  },
  'streak-visits': {
    beginner: { min: 26, count: 3 }, advanced: { min: 41, count: 5 },
    pro:      { min: 60, count: 5 }, expert:   { min: 60, count: 9 }
  },
  'checkout': {
    beginner: { rests: [32, 36, 40, 24, 20, 16] },
    advanced: { rests: [42, 50, 56, 60, 48, 52] },
    pro:      { rests: [70, 81, 85, 90, 96, 100] },
    expert:   { rests: [110, 121, 130, 141, 150, 170] }
  }
};
```

- `dailyTask(day, level): { mode, params, category }`
  - `mode = DAILY_ROTATION[((dayIndex(day) % 4) + 4) % 4]`
  - `rng = mulberry32(fnv1a(day + '|' + level))`
  - `params`: bei `hit-target` `{ target: pick(targets, rng), count }`; bei `min-visit` `{ min }`; bei `streak-visits` `{ min, count }`; bei `checkout` `{ rest: pick(rests, rng) }`
  - `category = CATEGORY_LABELS[mode]`

### 5.7 `streak.js`

- `countedDays(sessions): Set<string>` – alle `day` von Sessions mit `kind === 'daily'` und `completed === true`.
- `currentStreak(sessions, today): number` – Start bei `today`; ist `today` nicht gezählt, Start bei gestern; ist auch der Starttag nicht gezählt → 0; sonst rückwärts zählen, solange der Tag gezählt ist.
- `longestStreak(sessions): number` – längste Folge direkt aufeinanderfolgender gezählter Tage.
- `trainingDays(visits): number` – Anzahl verschiedener `day` in allen Aufnahmen.
- `isDailyDoneToday(sessions, today): boolean`

### 5.8 `stats.js`

`computeStats(visits): Stats` mit genau diesen Feldern (jeweils `null`, wenn der Nenner 0 ist):

| Feld | Berechnung |
| --- | --- |
| `average` | Summe `total` ÷ Summe `dartsThrown` × 3, nur Aufnahmen mit `context === 'scoring'` |
| `checkoutRate` | Anzahl `checkout === true` ÷ Anzahl `checkoutAttempt === true` |
| `doubleRate` | Zähler ÷ Nenner, siehe unten |
| `hitRate` | Darts mit `hit === true` ÷ Darts mit `hit !== null` |
| `totalDarts` | Summe `dartsThrown` aller Aufnahmen (0, nicht `null`, bei keinen Daten) |
| `singles`, `doubles`, `triples` | je `{ hits, attempts, rate }` aus Darts, deren Ziel mit `S` bzw. `D` bzw. `T` beginnt; `DB` zählt zu `doubles`; `N…` und `B` zählen hier nicht |

`doubleRate`:
- Aufnahmen mit `inputMode === 'sum'` und `checkoutAttempt === true`: Zähler + 1, wenn `checkout`; Nenner + `doubleAttempts`.
- Aufnahmen mit `inputMode` `'darts'` oder `'hits'`: Zähler + Darts mit Ziel `D…` oder `DB` und `hit === true`; Nenner + Darts mit Ziel `D…` oder `DB`.

Raten sind Werte zwischen 0 und 1.

## 6. Aufnahmen bauen (Session-Steuerung in `js/ui/screens/session.js`)

Die Session-Steuerung baut aus der Eingabe Aufnahmen nach diesen Regeln und ruft danach `evaluate` auf.

**Start:** Die Session wird sofort gespeichert (`endedAt: null`, `completed: false`, `result: null`). Bei Modus `random-checkout` werden vorher `params.rests = createRandomRests(startedAt)` gesetzt.

**Für jede gespeicherte Aufnahme gilt:** `seq` = Anzahl der bereits gespeicherten Aufnahmen dieser Session, `day` = Tag beim Speichern, `context` = `context` des Modus, `inputMode` = aktive Eingabeart, `checkoutAttempt` = (`context === 'checkout'`); bei Kontext `scoring` und `target` sind `doubleAttempts` und `restBefore` `null`, `bust` und `checkout` `false`.

**Eingabeart `hits`** (Kontext `target`):
- Jeder Tipp erzeugt einen Dart `{ target: status.target, segment: null, multiplier: null, points: null, hit: true|false }` („Treffer“ = `true`, „Daneben“ = `false`).
- Nach 3 Darts wird die Aufnahme gespeichert (`total: null`).
- Nach jedem Dart wird `evaluate` mit den gespeicherten Aufnahmen plus der laufenden aufgerufen. Ist `done`, wird die laufende Aufnahme sofort gespeichert (mit `dartsThrown` = bisherige Darts) und die Session beendet.

**Eingabeart `darts`**, Kontext `scoring`:
- Ziel jedes Darts: bei Modus `score` `params.target`, sonst `null`.
- Nach 3 Darts wird die Aufnahme gespeichert: `total` = Summe der Punkte.

**Eingabeart `darts`**, Kontext `checkout`:
- Nach jedem Dart: `evaluateCheckoutDarts(status.rest, bisherige Darts)`.
- Ziel jedes Darts: `dartTargetForRest(Rest vor diesem Dart)`.
- Bei `checkout` oder `bust` oder nach 3 Darts wird die Aufnahme gespeichert: `checkout`, `bust`, `total`, `doubleAttempts` aus dem Ergebnis, `restBefore = status.rest`, `checkoutAttempt: true`.

**Eingabeart `sum`**, Kontext `scoring`:
- OK speichert eine Aufnahme mit `total` = Eingabe, `dartsThrown: 3`.

**Eingabeart `sum`**, Kontext `checkout` (Rest = `status.rest`):
- Eingabe = Rest → Dialog „Ausgecheckt! Mit wie vielen Darts?“ mit Knöpfen „1“, „2“, „3“; deaktiviert ist jede Zahl k, für die `canCheckout(rest, k)` falsch ist. Danach Dialog „Wie viele Darts gingen aufs Doppel?“ mit Knöpfen „1“ bis „k“. Speichern mit `checkout: true`, `bust: false`, `dartsThrown: k`, `doubleAttempts` = Antwort.
- Eingabe > Rest oder Rest − Eingabe = 1 → Bust: Dialog „Wie viele Darts gingen aufs Doppel?“ mit „0“, „1“, „2“, „3“. Speichern mit `bust: true`, `total: 0`, `checkout: false`, `dartsThrown: 3`.
- Sonst → derselbe Doppel-Dialog mit „0“ bis „3“. Speichern mit `checkout: false`, `bust: false`, `total` = Eingabe, `dartsThrown: 3`.
- Immer: `checkoutAttempt: true`, `restBefore` = Rest.

**Rückgängig** (ein Knopf „Rückgängig“ in jedem Pad):
- Pfeile/Treffer: Hat die laufende Aufnahme Darts, wird der letzte entfernt. Ist sie leer, wird die letzte gespeicherte Aufnahme aus der Datenbank gelöscht; ihre Darts außer dem letzten werden zur laufenden Aufnahme. Hat die gelöschte Aufnahme keine Darts (Summen-Eingabe), wird sie nur gelöscht.
- Summe: Die letzte gespeicherte Aufnahme wird gelöscht.
- Ohne Aufnahmen ist „Rückgängig“ deaktiviert.

**Abbrechen** (Knopf „Abbrechen“ oben links): Dialog „Training abbrechen?“ mit Text „Bisherige Aufnahmen bleiben in der Statistik.“ und Knöpfen „Weiter trainieren“ und „Abbrechen“. Bei „Abbrechen“: laufende unvollständige Aufnahme verwerfen, Session mit `endedAt` = jetzt, `completed: false`, `result: null` speichern, zurück zum Ursprungs-Tab.

**Ende:** Ist `status.done`, Session mit `endedAt`, `completed = status.success`, `result = status.result` speichern und den Ergebnis-Bildschirm zeigen.

**Unterbrochene Sessions:** Beim App-Start bekommt jede Session mit `endedAt === null` `endedAt` = `createdAt` ihrer letzten Aufnahme (ohne Aufnahmen: `startedAt`), `completed: false`, `result: null`.

## 7. Speicher

### 7.1 `db.js` (IndexedDB)

- Datenbank `oche`, Version 1.
- Object Store `sessions`: `keyPath: 'id'`, Indizes `byDay` auf `day`, `byKind` auf `kind`.
- Object Store `visits`: `keyPath: 'id'`, Indizes `bySession` auf `sessionId`, `byDay` auf `day`.
- Exportierte Funktionen (alle `async`): `openDb()`, `putSession(session)`, `getSession(id)`, `getAllSessions()`, `putVisit(visit)`, `deleteVisit(id)`, `getVisitsBySession(sessionId)` (sortiert nach `seq`), `getAllVisits()`, `replaceAll({ sessions, visits })` (löscht beide Stores und schreibt alles in einer Transaktion).
- Beim ersten Start `navigator.storage.persist()` aufrufen, wenn vorhanden.
- Ist IndexedDB nicht verfügbar, zeigt die App nur den Text „Speicher nicht verfügbar. Bitte den privaten Modus beenden.“

### 7.2 `settings.js`

- `localStorage`-Schlüssel `oche.settings`, Inhalt JSON.
- Standardwerte: `{ theme: 'system', dailyLevel: 'beginner', inputMode: 'sum' }`.
- `inputMode` gilt für alle Modi mit `inputModes` `['sum', 'darts']` und wird beim Umschalten sofort gespeichert.
- Funktionen: `loadSettings()`, `saveSettings(settings)`; fehlende oder ungültige Werte werden durch Standardwerte ersetzt.

### 7.3 `backup.js`

- Export: Datei `oche-backup-YYYY-MM-DD.json` mit `{ version: 1, exportedAt, sessions, visits }`, Download über einen Blob-Link.
- Import: Dateiauswahl (`.json`), prüft `version === 1` sowie Arrays `sessions` und `visits`. Dann Dialog „Daten ersetzen?“ mit Text „Alle vorhandenen Trainingsdaten werden durch die Sicherung ersetzt.“ und Knöpfen „Abbrechen“ und „Ersetzen“. Bei „Ersetzen“: `replaceAll`. Ungültige Datei: Dialog „Datei ungültig“ mit Text „Das ist keine Sicherung dieser App.“ und Knopf „OK“.

## 8. Oberfläche

### 8.1 Gestaltung

- Ruhig und eigenständig: einfarbige Flächen, 1-px-Linien, keine Verläufe, keine Schatten, keine Emojis, keine Unschärfe-Effekte.
- Schrift: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; Grundgröße 17 px; alle Zahlen mit `font-variant-numeric: tabular-nums`.
- Größen: Abstand 16 px, Eckenradius 12 px, Pad-Knöpfe mindestens 52 px hoch, alle anderen Knöpfe mindestens 48 px hoch. Inhalt maximal 520 px breit, zentriert.
- Farben als CSS-Variablen in `:root`:

| Variable | Hell | Dunkel |
| --- | --- | --- |
| `--bg` | `#F4F1EA` | `#161514` |
| `--surface` | `#FFFFFF` | `#22201E` |
| `--text` | `#1E1D1B` | `#F1EEE8` |
| `--muted` | `#6B675F` | `#A39E94` |
| `--line` | `#DDD7CB` | `#34312D` |
| `--accent` | `#2F6B4F` | `#5FA37F` |
| `--danger` | `#B3362B` | `#E0604F` |
| `--on-accent` | `#FFFFFF` | `#161514` |

- Darstellung: `theme: 'light'` → Attribut `data-theme="light"` am `<html>`, `'dark'` → `data-theme="dark"`, `'system'` → kein Attribut, dann gilt `prefers-color-scheme`.
- Knöpfe: `touch-action: manipulation`; in Pads `user-select: none`.
- Sichere Bereiche: Seitenabstand mit `env(safe-area-inset-*)`.

### 8.2 Navigation

- Hash-Router in `main.js`: `#/home` (Start), `#/pfad`, `#/missionen`, `#/statistik`, `#/spiele`, `#/session`, `#/ergebnis`.
- Feste Tab-Leiste unten mit fünf Einträgen in dieser Reihenfolge: „Home“, „Pfad“, „Missionen“, „Statistik“, „Spiele“. Jeder mit einem einfachen Linien-Icon (inline SVG, 24 × 24, `stroke="currentColor"`, Strichstärke 2, keine Füllung): Haus, verzweigter Weg, Pokal, drei Balken, Zielscheibe. Aktiver Tab in `--accent`.
- Im Session- und Ergebnis-Bildschirm ist die Tab-Leiste ausgeblendet.
- Die laufende bzw. zuletzt beendete Session wird im Speicher von `main.js` gehalten, nicht in der URL. Wird `#/session` ohne laufende Session oder `#/ergebnis` ohne beendete Session aufgerufen (z. B. nach Neuladen), leitet der Router auf `#/home` um.

### 8.3 Home

1. Kopfzeile: Titel „Oche“, rechts Knopf mit Zahnrad-Icon (öffnet Einstellungen).
2. Karte „Serie“: große Zahl `currentStreak` (64 px), darunter „Tage Serie“, darunter zwei Zeilen „Längste Serie: {n}“ und „Trainingstage insgesamt: {n}“.
3. Karte „Tageschallenge“:
   - Stufenwahl als Segment-Schalter mit „Anfänger“, „Fortgeschritten“, „Pro“, „Experte“ (gespeichert in `dailyLevel`).
   - Kategorie (`category`) in `--muted`, darunter der Titel der Aufgabe.
   - Statuszeile: „Heute geschafft“ in `--accent`, wenn `isDailyDoneToday`, sonst „Heute offen“ in `--muted`.
   - Knopf „Starten“ (vor dem Schaffen) bzw. „Nochmal spielen“ (danach). Beide starten eine neue Session `kind: 'daily'` mit Modus und Parametern aus `dailyTask(heute, Stufe)`.

### 8.4 Spiele

Drei Karten, je mit Name, Beschreibung und Knopf „Starten“, der ein Blatt mit Einstellungen und Knopf „Los geht's“ öffnet:

| Name | Beschreibung | Einstellungen im Blatt |
| --- | --- | --- |
| „Around the Clock“ | „1 bis 20 und Bull der Reihe nach treffen.“ | Segment-Schalter „Alle Felder“ / „Nur Doubles“ / „Nur Triples“ → `variant` `'all'` / `'doubles'` / `'triples'` |
| „Score-Training“ | „10 oder 20 Aufnahmen auf ein Triple. Ergebnis ist dein Durchschnitt.“ | Segment-Schalter „Triple 20“ / „Triple 19“ und „10 Aufnahmen“ / „20 Aufnahmen“ |
| „Zufalls-Checkout“ | „10 zufällige Reste zwischen 2 und 170, je 3 Darts.“ | keine (nur „Los geht's“) |

Standard im Blatt: jeweils die erste Option.

### 8.5 Session-Bildschirm

Von oben nach unten:
1. Kopfzeile: links „Abbrechen“, Mitte Titel des Modus.
2. Aufgabenkarte: Titel, darunter `progressText`. Bei Kontext `checkout` zusätzlich groß „Rest {rest}“; bei Kontext `target` zusätzlich groß der Anzeigename von `status.target`.
3. Bei Modi mit `inputModes` `['sum', 'darts']`: Segment-Schalter „Summe“ / „Pfeile“. Umschalten ist nur möglich, solange die laufende Aufnahme leer ist.
4. Letzte Aufnahmen (nur Kontext `scoring` und `checkout`): die letzten 5 Summen als Reihe, neueste links; Bust wird als „Bust“ angezeigt.
5. Pad der aktiven Eingabeart am unteren Rand.

### 8.6 Pads

**Summe (`sum-pad.js`):**
- Anzeige der Eingabe (48 px), leer „0“ in `--muted`.
- Schnelltasten-Raster 3 × 3 mit `QUICK_SUMS`; Tipp setzt die Eingabe auf diesen Wert (speichert nicht).
- Ziffernblock 3 × 4: „1“–„9“, dann „⌫“, „0“, „OK“. Höchstens 3 Ziffern. „⌫“ löscht die letzte Ziffer. „OK“ ist bei leerer Eingabe deaktiviert.
- Darunter Knopf „Rückgängig“.
- „OK“ prüft `isValidVisitSum`. Bei ungültiger Summe: Text „Diese Summe ist mit drei Darts nicht möglich.“ in `--danger` unter der Anzeige, nichts wird gespeichert. Der Text verschwindet bei der nächsten Eingabe.

**Pfeile (`darts-pad.js`):**
- Anzeige: drei Felder für die Darts der laufenden Aufnahme (Schreibweise: „T20“, „D16“, „20“, „25“, „50“, „0“ für daneben, „–“ für leer), rechts die Summe. Bei Kontext `checkout` darunter „Rest {rest − Summe}“.
- Zeile mit zwei Umschaltern „Double“ und „Triple“: schließen sich gegenseitig aus; ein erneuter Tipp schaltet aus; nach jedem eingegebenen Dart sind beide wieder aus.
- Zahlenraster 5 Spalten × 4 Reihen mit „1“ bis „20“. Ist Double oder Triple aktiv, steht unter jeder Zahl klein der Wert (z. B. unter „16“ bei Double „32“).
- Letzte Reihe: „25“ (mit Double = 50; bei aktivem Triple deaktiviert), „Daneben“, „Rückgängig“.

**Treffer (`hits-pad.js`):**
- Zwei große Knöpfe nebeneinander: „Treffer“ (Fläche `--accent`, Schrift `--on-accent`) und „Daneben“ (Fläche `--surface`, Rand `--line`), je mindestens 96 px hoch.
- Darunter: drei Punkte für die Darts der laufenden Aufnahme (gefüllt = geworfen) und Knopf „Rückgängig“.

### 8.7 Dialog-Blatt (`sheet.js`)

- `openSheet({ title, text, buttons })` gibt ein Promise mit dem `value` des gedrückten Knopfs zurück. `buttons` = Array von `{ label, value, style: 'primary' | 'secondary' | 'danger', disabled }`.
- Erscheint von unten über einer halbtransparenten Fläche (`rgba(0, 0, 0, 0.4)`); ein Tipp auf die Fläche schließt nicht. Keine Animation.

### 8.8 Ergebnis-Bildschirm

- Überschrift „Geschafft“ bei `success`, sonst „Beendet“.
- `resultText` groß.
- Bei `kind: 'daily'` und `success` zusätzlich: „Serie: {currentStreak} Tage“.
- Knopf „Fertig“ → zurück zum Ursprungs-Tab (Home bei Tageschallenge, Spiele bei Spielen).

### 8.9 Statistik

- Titel „Statistik“.
- Gibt es keine Aufnahme: nur der Text „Noch keine Würfe. Starte die Tageschallenge auf Home.“
- Sonst Raster mit 2 Spalten und 6 Kacheln (Wert groß, Bezeichnung klein): „3-Dart-Durchschnitt“, „Checkout-Quote“, „Double-Quote“, „Trefferquote“, „Gesamte Darts“, „Trainingstage“.
- Abschnitt „Genauigkeit“: drei Zeilen „Singles“, „Doubles“, „Triples“, je mit „{hits} von {attempts}“, Prozentwert rechts und einem Balken (Füllung `--accent`, Hintergrund `--line`).
- Werte ohne Daten: „–“.

### 8.10 Einstellungen (Blatt, geöffnet über das Zahnrad)

- „Darstellung“: Segment-Schalter „System“ / „Hell“ / „Dunkel“, wirkt sofort.
- Knopf „Daten sichern“ (Export) und Knopf „Daten laden“ (Import).
- Unten in `--muted`: „Version 1.0.0“.
- Knopf „Schließen“.

### 8.11 Platzhalter

- Pfad: Titel „Pfad“, Text „Kommt in einer späteren Version.“
- Missionen: Titel „Missionen“, Text „Kommt in einer späteren Version.“

### 8.12 Zahlenformat (`format.js`)

- Durchschnitt: eine Nachkommastelle, deutsches Komma (z. B. „52,8“), über `formatAverage` aus `modes.js`.
- Prozent: eine Nachkommastelle, Leerzeichen vor dem Zeichen (z. B. „38,6 %“).
- Ganze Zahlen mit Tausenderpunkt (z. B. „4.187“), über `Intl.NumberFormat('de-DE')`.
- `null` → „–“.

## 9. PWA

**`index.html`**: `lang="de"`, `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F4F1EA">`, `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#161514">`, `<meta name="mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-title" content="Oche">`, `<link rel="apple-touch-icon" href="./icons/icon-180.png">`, `<link rel="manifest" href="./manifest.webmanifest">`, `<link rel="stylesheet" href="./css/app.css">`, `<script type="module" src="./js/main.js"></script>`, Titel „Oche“.

**`manifest.webmanifest`** (exakt):

```json
{
  "name": "Oche",
  "short_name": "Oche",
  "lang": "de",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#F4F1EA",
  "theme_color": "#F4F1EA",
  "icons": [
    { "src": "./icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "./icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

**`sw.js`**:
- `const CACHE_NAME = 'oche-1.0.0';`
- `const APP_SHELL = [...]` mit allen Dateien der App (ohne `tests/`, `tools/`, `docs/`, `README.md`, `package.json`), relativ (`'./'`, `'./index.html'`, …).
- `install`: alle `APP_SHELL`-Dateien in den Cache, dann `self.skipWaiting()`.
- `activate`: alle Caches löschen, deren Name nicht `CACHE_NAME` ist, dann `self.clients.claim()`.
- `fetch`: nur GET-Anfragen der eigenen Herkunft; zuerst Cache, sonst Netzwerk.
- `main.js` registriert `./sw.js` beim Start.
- **Regel für jede spätere Änderung:** Versionsnummer in `package.json`, `CACHE_NAME` und dem Text „Version …“ in den Einstellungen gemeinsam erhöhen; neue Dateien in `APP_SHELL` aufnehmen.

**Icons** (`tools/make-icons.mjs`, nur mit Node-Bordmitteln `node:fs` und `node:zlib`, eigener PNG-Schreiber mit CRC32):
- erzeugt `icons/icon-180.png`, `icons/icon-192.png`, `icons/icon-512.png` (RGBA, quadratisch);
- Motiv: Fläche `#2F6B4F`; weißer Ring um die Mitte mit Außenradius 0,36 × Größe und Breite 0,07 × Größe; weißer gefüllter Kreis in der Mitte mit Radius 0,09 × Größe; Kanten mit 1 px Kantenglättung über die Abstandsberechnung;
- wird einmal mit `npm run icons` ausgeführt, die PNG-Dateien werden committet.

## 10. Tests (`tests/`, Node-Test-Runner, `node:test` und `node:assert/strict`)

Mindestens diese Fälle, jeweils als eigener `test(...)`. Kurzschreibweise für Darts in dieser Liste: `T20` = `{ segment: 20, multiplier: 3 }`, `D16` = `{ segment: 16, multiplier: 2 }`, `S20` = `{ segment: 20, multiplier: 1 }`, `DB` = `{ segment: 25, multiplier: 2 }`, `S0` = daneben = `{ segment: 0, multiplier: 0 }`.

**dates.test.js**
- `addDays('2026-03-28', 2)` → `'2026-03-30'` (über die Zeitumstellung)
- `addDays('2026-01-01', -1)` → `'2025-12-31'`
- `dayIndex('2026-01-01')` → 0, `dayIndex('2026-01-05')` → 4, `dayIndex('2025-12-31')` → −1

**random.test.js**
- gleicher Text → gleicher `fnv1a`-Wert; `fnv1a('')` → `2166136261`
- `mulberry32` mit gleichem Startwert liefert dieselbe Folge; alle Werte liegen in [0, 1)

**darts.test.js**
- `dartPoints(20, 3)` → 60, `dartPoints(25, 2)` → 50, `dartPoints(0, 0)` → 0
- `isHit('N20', 20, 2)` → true, `isHit('S20', 20, 3)` → false, `isHit('B', 25, 1)` → true, `isHit('DB', 25, 1)` → false
- `isValidVisitSum`: 180 → true, 179 → false, 163 → false, 162 → true, 181 → false, −1 → false, 2.5 → false
- `canCheckout`: (50, 1) → true, (42, 1) → false, (99, 2) → false, (100, 2) → true, (170, 3) → true, (169, 3) → false, (171, 3) → false
- `evaluateCheckoutDarts(32, [D16])` → checkout, 1 Doppelversuch
- `evaluateCheckoutDarts(40, [S20, S20])` → bust (Rest 0 ohne Doppel), total 0
- `evaluateCheckoutDarts(3, [S2])` → bust (Rest 1)
- `evaluateCheckoutDarts(50, [DB])` → checkout
- `evaluateCheckoutDarts(100, [T20, S20])` → open, total 80, 1 Doppelversuch (der zweite Dart fiel bei Rest 40)
- `evaluateCheckoutDarts(36, [S0, D18])` → checkout, 2 Doppelversuche, dartsUsed 2 (`S0` = daneben)

**modes.test.js**
- `hit-target` (`T20`, 6): 6 Treffer in 8 Darts → done, success, result 8
- `min-visit` (60): Summen 45, 60 → done in Aufnahme 2
- `streak-visits` (41, 3): Summen 45, 50, 20, 41, 60, 80 → done, result 6
- `checkout` (32): Aufnahmen mit checkout false, false, true → result 3
- `atc` `'triples'`: 20 Treffer → done; 19 Treffer → nicht done, Ziel `T20`
- `atc` `'all'`: nach 20 Treffern ist das Ziel `B`
- `score` (T20, 10): 10 Aufnahmen à 60 → done, Durchschnitt 60, resultText „Durchschnitt 60,0“
- `random-checkout`: `createRandomRests('x')` liefert 10 Werte zwischen 2 und 170, keiner in `BOGEY_THREE_DARTS`, gleicher Text → gleiche Reste

**daily.test.js**
- gleicher Tag und gleiche Stufe → gleiche Aufgabe
- `2026-01-01` → `hit-target`, `2026-01-02` → `min-visit`, `2026-01-04` → `checkout`, `2026-01-05` → `hit-target`, `2025-12-31` → `checkout`
- Parameter stammen immer aus `DAILY_PARAMS` der Stufe

**stats.test.js**
- leere Liste → alle Raten und `average` `null`, `totalDarts` 0
- Beispiel mit gemischten Aufnahmen: `average` nur aus `scoring`, `doubleRate` aus Summen-Checkouts plus Doppel-Darts gemäß 5.8 (Erwartungswerte von Hand ausrechnen und im Test kommentieren)

**streak.test.js**
- gezählte Tage 15., 16., 17. und heute = 17. → 3
- gezählte Tage 15., 16. und heute = 17. (heute offen) → 2
- gezählte Tage 14., 15. und heute = 17. → 0
- `longestStreak` über eine Lücke hinweg
- eine nicht geschaffte Tages-Session zählt nicht; eine Spiel-Session zählt nicht

## 11. README.md

Kurz auf Deutsch: was die App ist, Adresse `https://karlo2026.github.io/oche/`, `npm test`, `npm run icons`, Hinweis auf `docs/auftrag.md` und die Versionsregel aus Abschnitt 9.

## 12. Schritte und Commits

1. Gerüst: `.nojekyll`, `package.json`, `index.html`, `manifest.webmanifest`, `css/app.css` (Farben und Grundlayout), `js/main.js` mit Router und Tab-Leiste, Platzhalter-Bildschirme für alle fünf Tabs. Commit „Schritt 1: Projektgerüst und Navigation“.
2. Logik: `dates.js`, `random.js`, `darts.js` mit Tests. Commit „Schritt 2: Grundlogik Darts“.
3. Modi und Tagesaufgabe: `modes.js`, `daily.js` mit Tests. Commit „Schritt 3: Trainingsmodi und Tagesaufgabe“.
4. Statistik und Serie: `stats.js`, `streak.js` mit Tests. Commit „Schritt 4: Statistik und Serie“.
5. Speicher: `db.js`, `settings.js`, `backup.js`. Commit „Schritt 5: Speicher“.
6. Oberfläche: `dom.js`, `format.js`, `sheet.js`, drei Pads, Session- und Ergebnis-Bildschirm. Commit „Schritt 6: Eingabe und Session“.
7. Bildschirme: Home, Spiele, Statistik, Einstellungen, Platzhalter Pfad und Missionen. Commit „Schritt 7: Bildschirme“.
8. PWA: `sw.js`, `tools/make-icons.mjs`, Icons erzeugen, `README.md`. Commit „Schritt 8: PWA und Icons“.
9. Abnahme nach Abschnitt 13, gefundene Fehler beheben. Commit „Schritt 9: Abnahme“.

GitHub Pages schalte ich selbst ein. Nenne mir am Ende nur die Adresse.

## 13. Abnahme-Checkliste

1. `npm test` läuft ohne Fehler.
2. Die Browser-Konsole zeigt beim Start und auf jedem Bildschirm keine Fehler.
3. In `js/logic/` gibt es keinen Zugriff auf `window`, `document`, `localStorage`, `indexedDB`, `Date.now()` oder `new Date()` ohne Argument.
4. Alle Pfade in HTML, Manifest, Service Worker und JS sind relativ.
5. Alle fünf Tabs öffnen den richtigen Bildschirm; Pfad und Missionen zeigen den Platzhaltertext.
6. Die heutige Tageschallenge wurde bis „Geschafft“ gespielt; danach zeigt Home „Heute geschafft“ und die Serie ist 1. Die übrigen Vorlagen sind durch `modes.test.js` und `daily.test.js` abgedeckt; ihre Eingabewege werden über die Spiele in Punkt 12 geprüft.
7. Summen-Eingabe lehnt 179 und 181 ab und zeigt den Fehlertext.
8. Checkout per Summe: Bei Rest 100 ist im Dart-Dialog „1“ deaktiviert, „2“ und „3“ sind aktiv.
9. Checkout per Pfeilen: Rest 40, Eingabe S20, S20 → Bust, Aufnahme endet sofort.
10. „Rückgängig“ funktioniert in allen drei Pads nach Abschnitt 6, auch über eine Aufnahmegrenze hinweg.
11. Umschalter „Summe“ / „Pfeile“ bleibt nach Neuladen erhalten.
12. Alle drei Spiele lassen sich mit allen Einstellungen bis zum Ergebnis spielen.
13. Abbrechen speichert die Session als nicht geschafft; bisherige Aufnahmen erscheinen in der Statistik.
14. Statistik zeigt ohne Daten nur den Hinweistext und mit Daten alle Werte im Format nach 8.12.
15. Export erzeugt eine Datei; Import dieser Datei stellt denselben Stand wieder her.
16. Hell, Dunkel und System funktionieren; die Farben entsprechen der Tabelle in 8.1.
17. Die App läuft nach einmaligem Laden auch ohne Netz (Service Worker), getestet mit „Offline“ in den Entwicklerwerkzeugen.
18. Kein Text der Oberfläche weicht von diesem Auftrag ab.
