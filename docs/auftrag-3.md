# Auftrag: Dart-Trainings-App „Oche“ – Ausbaustufe 3: Bots

Ausbaustufe 2 ist gebaut und abgenommen. Dieser Auftrag baut darauf auf und ist vollständig.

## 0. Arbeitsregeln (zuerst lesen, gelten immer)

1. Lies `docs/auftrag.md` (Stufe 1), `docs/auftrag-2.md` (Stufe 2) und diese Datei vollständig, bevor du etwas änderst. Alles aus Stufe 1 und 2 gilt weiter, außer wo diese Datei es ausdrücklich ändert. Bei einem Widerspruch gilt diese Datei.
2. Halte dich wörtlich an Dateinamen, Funktionsnamen, Werte, Regeln und UI-Texte. UI-Texte stehen in „Anführungszeichen“ und werden exakt so übernommen (ohne die Anführungszeichen).
3. `js/logic/bot.js` und `tests/bot.test.js` stehen in Abschnitt 3 und 9 als fertiger Code. Übernimm beide Zeichen für Zeichen. Ändere darin nichts, auch nicht Formatierung, Zahlen oder Kommentare.
4. Füge nichts hinzu, was hier nicht verlangt ist: keine Bibliotheken, kein Build-Schritt, keine zusätzlichen Funktionen, keine Animationen, keine Verzögerungen, keine Emojis.
5. Ist etwas unklar, fehlt etwas, weicht ein Dateiname oder eine Funktion aus Stufe 1 ab oder widerspricht sich etwas: halte an und frag nach. Rate nicht.
6. Alle Tests aus Stufe 1 und 2 bleiben grün. Ein bestehender Test wird nur geändert, wo diese Datei eine Regel ändert; das steht dann beim Schritt.
7. Arbeite die Schritte in Abschnitt 12 in genau dieser Reihenfolge ab. Nach jedem Schritt: `npm test`, Fehler beheben, committen (Commit-Text steht beim Schritt), `git push`.
8. Code-Stil wie bisher: Bezeichner Englisch, Kommentare und UI-Texte Deutsch, JSDoc für jede exportierte Funktion, kleine Module mit einer Aufgabe, keine doppelte Logik, kein toter Code.
9. Module unter `js/logic/` bleiben reine Funktionen ohne Zugriff auf `window`, `document`, `localStorage`, `indexedDB`, `crypto` oder die aktuelle Uhrzeit.
10. Kopiere diese Datei unverändert nach `docs/auftrag-3.md`, falls sie dort noch nicht liegt.
11. Am Ende gehst du die Abnahme-Checkliste (Abschnitt 13) Punkt für Punkt durch und meldest je Punkt „erfüllt“ oder „nicht erfüllt“ mit Begründung.

## 1. Umfang

**Ausbaustufe 3 enthält genau:**
- A. Normale Bots in X01: 12 Stufen von Schnitt 25 bis Schnitt 100.
- B. Den dynamischen Bot in X01. Seine Stärke wird vor jedem Spiel so berechnet, dass du eine Gewinnchance von 50 % hast, und bleibt während des Spiels gleich. Er ist erst spielbar, wenn du 3 Spiele gegen normale Bots beendet hast.
- C. Den Ablauf eines Bot-Spiels: Der Bot wirft sofort, wenn er dran ist; „Rückgängig“ springt bis zu deiner letzten Aufnahme zurück.

**Nicht in Ausbaustufe 3 (nicht bauen):** Bots in Cricket, Bob's 27, Pfad oder Tageschallenge; Wartezeiten oder Animationen beim Bot-Wurf; Sprachausgabe; eigene Statistik-Seite für Bots; Online-Spiel.

## 2. Wie der Bot wirft (zum Verständnis, die Umsetzung steht in Abschnitt 3)

- Der Bot zielt auf die Mitte eines Felds. Wo der Dart landet, ist zufällig: Die Abweichung in x und y ist normalverteilt mit der Streuung `sigma` in Millimetern. Kleine Streuung = starker Bot.
- Die Scheibe hat die offiziellen Maße: Bullseye bis 6,35 mm, Bull bis 15,9 mm, Triple-Ring 99–107 mm, Doppel-Ring 162–170 mm, Reihenfolge der Zahlen ab oben im Uhrzeigersinn 20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5.
- Worauf der Bot zielt, entscheidet `chooseAim`: Doppel, wenn er auschecken kann, sonst ein Feld, das einen guten Doppel-Rest stellt, sonst Triple 20.
- Die 12 Stufen und die Tabelle in `bot.js` sind vorab mit über einer Million simulierter Legs berechnet. Jede Stufe erreicht im Mittel den Durchschnitt in ihrem Namen.
- **Dynamischer Bot:**
  1. Deine Stärke ist dein Durchschnitt in den letzten 30 X01-Aufnahmen mit einem Rest von mindestens 182 (reines Punkten).
  2. Gewinnst du gegen den dynamischen Bot öfter, als du verlierst, wird dieser Wert etwas angehoben, sonst gesenkt: 1,5 Punkte je Sieg mehr als Niederlagen in den letzten 10 Spielen gegen ihn, höchstens 15 Punkte.
  3. Daraus ergibt sich deine Streuung. Dann wird die Streuung des Bots gesucht, bei der von 600 simulierten Spielen mit genau deinen Einstellungen (Startpunkte, Legs, wer anfängt) die Hälfte an dich geht.

## 3. Neue Datei `js/logic/bot.js` (exakt dieser Code)

```js
// Bot-Gegner für X01. Reine Funktionen, kein Zugriff auf Uhrzeit oder Speicher.
import { fnv1a, mulberry32 } from './random.js';
import {
  dartPoints,
  isDoubleFinish,
  canCheckout,
  evaluateCheckoutDarts,
  dartTargetForRest,
  isHit
} from './darts.js';

/** Zahlen der Scheibe im Uhrzeigersinn, oben beginnend. */
export const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

/** Reste, die der Bot sich für den letzten Dart stellt, beste zuerst. */
export const LEAVE_ORDER = [40, 32, 16, 36, 24, 20, 8, 12, 28, 4, 38, 34, 30, 26, 22, 18, 14, 10, 6, 2, 50];

/** Die 12 Stufen der normalen Bots: Streuung in mm und 3-Dart-Durchschnitt in 501. */
export const BOT_LEVELS = [
  { level: 1, sigma: 34.9, average: 25 },
  { level: 2, sigma: 28.7, average: 30 },
  { level: 3, sigma: 24.1, average: 35 },
  { level: 4, sigma: 20.8, average: 40 },
  { level: 5, sigma: 18.4, average: 45 },
  { level: 6, sigma: 16.4, average: 50 },
  { level: 7, sigma: 14.8, average: 55 },
  { level: 8, sigma: 13.4, average: 60 },
  { level: 9, sigma: 11.1, average: 70 },
  { level: 10, sigma: 9.3, average: 80 },
  { level: 11, sigma: 7.7, average: 90 },
  { level: 12, sigma: 6.4, average: 100 }
];

/** Streuung in mm → [Streuung, Durchschnitt beim Punkten auf T20, Durchschnitt über ganze 501-Legs]. */
export const SIGMA_TABLE = [
  [4, 141.9, 127.6], [5, 129, 114.2], [6, 118.6, 103.8], [7, 109.9, 95.3],
  [8, 102, 88], [9, 95, 81.5], [10, 88.5, 75.9], [11, 82.7, 70.6],
  [12, 77.5, 65.7], [13, 72.8, 61.6], [14, 68.6, 57.7], [15, 64.9, 54.2],
  [16, 61.6, 51.2], [17, 58.7, 48.4], [18, 56, 45.8], [20, 51.7, 41.4],
  [22, 48.4, 38], [24, 45.9, 35.1], [26, 43.8, 32.7], [28, 42.3, 30.7],
  [30, 40.9, 28.7], [32, 39.8, 27], [35, 38.4, 24.9], [38, 37.3, 23],
  [41, 36.2, 21.2], [45, 34.9, 19.2], [50, 33.4, 17], [55, 32, 15.1],
  [60, 30.8, 13.6], [70, 28.4, 11], [80, 26.3, 9.1], [100, 22.6, 6.4]
];

/** Grenzen der Streuung des dynamischen Bots in mm. */
export const DYNAMIC_SIGMA_MIN = 4;
export const DYNAMIC_SIGMA_MAX = 60;

/** Spiele gegen normale Bots, ab denen der dynamische Bot spielbar ist. */
export const DYNAMIC_UNLOCK_GAMES = 3;

const MAX_REST = 501;

const SETUP_TARGETS = [];
for (let n = 20; n >= 1; n--) SETUP_TARGETS.push('S' + n);
SETUP_TARGETS.push('B');
for (let n = 20; n >= 1; n--) SETUP_TARGETS.push('T' + n);

const FIRST_TARGETS = [];
for (let n = 20; n >= 10; n--) FIRST_TARGETS.push('T' + n);
FIRST_TARGETS.push('B');
for (let n = 20; n >= 1; n--) FIRST_TARGETS.push('S' + n);

/**
 * Punkte eines Zielcodes (S…, D…, T…, B, DB), wenn er getroffen wird.
 * @param {string} target
 * @returns {number}
 */
export function targetValue(target) {
  if (target === 'DB') return 50;
  if (target === 'B') return 25;
  const factor = { S: 1, D: 2, T: 3 }[target[0]];
  return factor * Number(target.slice(1));
}

/**
 * Zielcode, auf den der Bot bei diesem Rest mit so vielen übrigen Darts zielt.
 * @param {number} rest 2 bis 501
 * @param {number} dartsLeft 1 bis 3
 * @returns {string}
 */
export function chooseAim(rest, dartsLeft) {
  if (isDoubleFinish(rest)) return rest === 50 ? 'DB' : 'D' + rest / 2;
  let setup = null;
  let setupRank = LEAVE_ORDER.length;
  for (const target of SETUP_TARGETS) {
    const rank = LEAVE_ORDER.indexOf(rest - targetValue(target));
    if (rank !== -1 && rank < setupRank) {
      setup = target;
      setupRank = rank;
    }
  }
  if (setup !== null && dartsLeft >= 2) return setup;
  if (dartsLeft === 3) {
    for (const target of FIRST_TARGETS) {
      if (canCheckout(rest - targetValue(target), 2)) return target;
    }
  }
  if (setup !== null) return setup;
  return 'T20';
}

const AIMS = [null, [], [], []];
for (let dartsLeft = 1; dartsLeft <= 3; dartsLeft++) {
  for (let rest = 2; rest <= MAX_REST; rest++) AIMS[dartsLeft][rest] = chooseAim(rest, dartsLeft);
}

/**
 * Mittelpunkt eines Zielfelds in mm, x nach rechts, y nach oben, 0 = Bullseye.
 * @param {string} target
 * @returns {{ x: number, y: number }}
 */
export function aimPoint(target) {
  if (target === 'DB' || target === 'B') return { x: 0, y: 0 };
  const radius = { S: 134.5, D: 166, T: 103 }[target[0]];
  const index = BOARD_ORDER.indexOf(Number(target.slice(1)));
  const angle = ((90 - index * 18) * Math.PI) / 180;
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

/**
 * Feld der Scheibe an einem Punkt in mm.
 * @param {number} x
 * @param {number} y
 * @returns {{ segment: number, multiplier: number }}
 */
export function fieldAt(x, y) {
  const r = Math.sqrt(x * x + y * y);
  if (r <= 6.35) return { segment: 25, multiplier: 2 };
  if (r <= 15.9) return { segment: 25, multiplier: 1 };
  if (r > 170) return { segment: 0, multiplier: 0 };
  const degrees = (Math.atan2(y, x) * 180) / Math.PI;
  const fromTop = (((90 - degrees + 9) % 360) + 360) % 360;
  const segment = BOARD_ORDER[Math.floor(fromTop / 18) % 20];
  let multiplier = 1;
  if (r >= 99 && r <= 107) multiplier = 3;
  if (r >= 162) multiplier = 2;
  return { segment, multiplier };
}

/**
 * Ein Wurf: Abweichung vom Zielpunkt normalverteilt mit Streuung sigma (mm) in x und y.
 * Verbraucht genau zwei Zufallszahlen.
 * @param {string} target
 * @param {number} sigma
 * @param {() => number} rng
 * @returns {{ segment: number, multiplier: number }}
 */
export function throwDart(target, sigma, rng) {
  const aim = aimPoint(target);
  const length = sigma * Math.sqrt(-2 * Math.log(1 - rng()));
  const turn = 2 * Math.PI * rng();
  return fieldAt(aim.x + length * Math.cos(turn), aim.y + length * Math.sin(turn));
}

/**
 * Eine Aufnahme des Bots in X01 mit Double-Out. Endet nach 3 Darts, Checkout oder Bust.
 * @param {number} rest 2 bis 501
 * @param {number} sigma
 * @param {() => number} rng
 * @returns {{ segment: number, multiplier: number }[]}
 */
export function botVisit(rest, sigma, rng) {
  const darts = [];
  let current = rest;
  for (let i = 0; i < 3; i++) {
    const dart = throwDart(AIMS[3 - i][current], sigma, rng);
    darts.push(dart);
    const next = current - dartPoints(dart.segment, dart.multiplier);
    if (next < 2) break;
    current = next;
  }
  return darts;
}

/**
 * Zufallsquelle für die Bot-Aufnahme Nummer index (0, 1, 2, …) einer Session.
 * @param {string} seed params.botSeed
 * @param {number} index
 * @returns {() => number}
 */
export function botRng(seed, index) {
  return mulberry32(fnv1a(seed + '|' + index));
}

/**
 * Felder einer Bot-Aufnahme, wie sie die Pfeil-Eingabe in X01 speichern würde.
 * @param {number} rest Rest des Bots vor der Aufnahme
 * @param {{ segment: number, multiplier: number }[]} throws
 * @returns {object}
 */
export function botVisitFields(rest, throws) {
  const result = evaluateCheckoutDarts(rest, throws);
  let current = rest;
  const darts = throws.map((t) => {
    const target = dartTargetForRest(current);
    const points = dartPoints(t.segment, t.multiplier);
    current -= points;
    return {
      target,
      segment: t.segment,
      multiplier: t.multiplier,
      points,
      hit: target === null ? null : isHit(target, t.segment, t.multiplier)
    };
  });
  return {
    inputMode: 'darts',
    total: result.total,
    dartsThrown: throws.length,
    darts,
    bust: result.outcome === 'bust',
    checkoutAttempt: canCheckout(rest, 3),
    checkout: result.outcome === 'checkout',
    doubleAttempts: result.doubleAttempts,
    restBefore: rest
  };
}

function interpolate(column, value, resultColumn) {
  const rows = SIGMA_TABLE;
  const ascending = rows[rows.length - 1][column] > rows[0][column];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i][column];
    const b = rows[i + 1][column];
    const inside = ascending ? value >= a && value <= b : value <= a && value >= b;
    if (inside) {
      const share = b === a ? 0 : (value - a) / (b - a);
      return rows[i][resultColumn] + share * (rows[i + 1][resultColumn] - rows[i][resultColumn]);
    }
  }
  const first = rows[0][column];
  const last = rows[rows.length - 1][column];
  const nearFirst = Math.abs(value - first) < Math.abs(value - last);
  return nearFirst ? rows[0][resultColumn] : rows[rows.length - 1][resultColumn];
}

/**
 * 3-Dart-Durchschnitt über ganze 501-Legs bei dieser Streuung.
 * @param {number} sigma
 * @returns {number}
 */
export function legAverageForSigma(sigma) {
  return interpolate(0, sigma, 2);
}

/**
 * Streuung, die beim Punkten auf T20 diesen 3-Dart-Durchschnitt ergibt.
 * @param {number} average
 * @returns {number}
 */
export function sigmaForScoring(average) {
  return interpolate(1, average, 0);
}

/**
 * Durchschnitt beim Punkten: die letzten 30 Aufnahmen des Spielers in X01
 * mit einem Rest von mindestens 182 vor der Aufnahme.
 * @param {object[]} visits alle Aufnahmen
 * @returns {number | null} null ohne solche Aufnahmen
 */
export function playerScoringAverage(visits) {
  const scoring = visits
    .filter((v) => v.context === 'x01' && (v.player ?? 0) === 0 && v.restBefore >= 182)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
    .slice(-30);
  if (scoring.length === 0) return null;
  const points = scoring.reduce((sum, v) => sum + v.total, 0);
  const darts = scoring.reduce((sum, v) => sum + v.dartsThrown, 0);
  return (points / darts) * 3;
}

/**
 * Ein X01-Spiel zweier Bots. Gibt den Sieger zurück (0 oder 1).
 * @param {[number, number]} sigmas
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @param {() => number} rng
 * @returns {number}
 */
export function simulateGame(sigmas, game, rng) {
  const legsWon = [0, 0];
  let leg = 0;
  while (legsWon[0] < game.legsToWin && legsWon[1] < game.legsToWin) {
    const rests = [game.start, game.start];
    let player = (game.firstPlayer + leg) % 2;
    for (;;) {
      const throws = botVisit(rests[player], sigmas[player], rng);
      const result = evaluateCheckoutDarts(rests[player], throws);
      if (result.outcome === 'checkout') {
        legsWon[player]++;
        break;
      }
      if (result.outcome === 'open') rests[player] -= result.total;
      player = 1 - player;
    }
    leg++;
  }
  return legsWon[0] === game.legsToWin ? 0 : 1;
}

/**
 * Anteil gewonnener Spiele von Spieler 0 in games simulierten Spielen.
 * Gleiche Einstellungen nutzen immer dieselben Zufallszahlen.
 * @param {number} sigmaPlayer
 * @param {number} sigmaBot
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @param {number} [games]
 * @param {string} [seed]
 * @returns {number} 0 bis 1
 */
export function winChance(sigmaPlayer, sigmaBot, game, games = 600, seed = 'win') {
  const rng = mulberry32(fnv1a(`${seed}|${game.start}|${game.legsToWin}|${game.firstPlayer}`));
  let wins = 0;
  for (let i = 0; i < games; i++) {
    if (simulateGame([sigmaPlayer, sigmaBot], game, rng) === 0) wins++;
  }
  return wins / games;
}

/**
 * Streuung des dynamischen Bots, bei der der Spieler eine Gewinnchance von 50 % hat.
 * @param {number} sigmaPlayer
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @returns {number} auf eine Nachkommastelle gerundet
 */
export function dynamicSigma(sigmaPlayer, game) {
  let strong = DYNAMIC_SIGMA_MIN;
  let weak = DYNAMIC_SIGMA_MAX;
  if (winChance(sigmaPlayer, strong, game) >= 0.5) return strong;
  if (winChance(sigmaPlayer, weak, game) <= 0.5) return weak;
  for (let i = 0; i < 10; i++) {
    const middle = (strong + weak) / 2;
    if (winChance(sigmaPlayer, middle, game) < 0.5) strong = middle;
    else weak = middle;
  }
  return Math.round(((strong + weak) / 2) * 10) / 10;
}

function byStart(a, b) {
  return a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0;
}

/**
 * Alles, was der dynamische Bot vor einem Spiel braucht.
 * @param {object[]} sessions alle Sessions
 * @param {object[]} visits alle Aufnahmen
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @returns {{ unlocked: boolean, gamesLeft: number, wins: number, losses: number,
 *   sigma: number | null, average: number | null, chance: number | null }}
 */
export function dynamicStrength(sessions, visits, game) {
  const finished = sessions.filter((s) => s.mode === 'x01' && s.result !== null);
  const botGames = finished.filter((s) => s.params.opponent === 'bot').length;
  const dynamicGames = finished.filter((s) => s.params.opponent === 'dynamic').sort(byStart);
  const wins = dynamicGames.filter((s) => s.completed).length;
  const losses = dynamicGames.length - wins;
  const base = { wins, losses, sigma: null, average: null, chance: null };
  const scoring = playerScoringAverage(visits);
  if (botGames < DYNAMIC_UNLOCK_GAMES || scoring === null) {
    return { ...base, unlocked: false, gamesLeft: Math.max(0, DYNAMIC_UNLOCK_GAMES - botGames) };
  }
  const recent = dynamicGames.slice(-10);
  const net = recent.filter((s) => s.completed).length * 2 - recent.length;
  const correction = Math.max(-15, Math.min(15, net * 1.5));
  const sigmaPlayer = sigmaForScoring(scoring + correction);
  const sigma = dynamicSigma(sigmaPlayer, game);
  return {
    ...base,
    unlocked: true,
    gamesLeft: 0,
    sigma,
    average: Math.round(legAverageForSigma(sigma)),
    chance: Math.round(winChance(sigmaPlayer, sigma, game) * 100)
  };
}
```

## 4. Änderungen an Bestehendem

### 4.1 Version
- Version überall auf `3.0.0`: `package.json`, `CACHE_NAME = 'oche-3.0.0'` in `sw.js`, Text „Version 3.0.0“ in den Einstellungen.
- `js/logic/bot.js` kommt in `APP_SHELL`.

### 4.2 Parameter von X01
Die Session-`params` von X01 bekommen diese Felder. Alte Sessions ohne diese Felder bleiben gültig; dann gelten die Standardwerte.

| Feld | Werte | Standard für alte Sessions |
| --- | --- | --- |
| `opponent` | `'none'` (allein), `'guest'`, `'bot'`, `'dynamic'` | `'guest'` bei `players` 2, sonst `'none'` |
| `botLevel` | 1 bis 12 bei `'bot'`, sonst `null` | `null` |
| `botSigma` | Streuung in mm bei `'bot'` und `'dynamic'`, sonst `null` | `null` |
| `botAverage` | angezeigter Schnitt bei `'bot'` und `'dynamic'`, sonst `null` | `null` |
| `botSeed` | Text bei `'bot'` und `'dynamic'`, sonst `null` | `null` |
| `firstPlayer` | 0 oder 1 | 0 |

`players` ist 1 bei `'none'`, sonst 2.

In `js/logic/modes.js` kommen zwei Funktionen dazu (exportiert, mit JSDoc):
- `x01Opponent(params)` gibt `params.opponent` zurück. Fehlt das Feld: `'guest'` bei `params.players === 2`, sonst `'none'`.
- `playerNames(params)` gibt zurück:
  - `['Ich', 'Bot ' + params.botLevel]` bei `'bot'`
  - `['Ich', 'Dyn. Bot']` bei `'dynamic'`
  - sonst `PLAYER_NAMES`

### 4.3 Regeln von X01
- **Wer anfängt:** Leg L (ab 0) beginnt Spieler `((params.firstPlayer ?? 0) + L) % players`. Das ersetzt die Regel `L % players` aus Stufe 2, Abschnitt 6.1. Bei alten Sessions ändert sich dadurch nichts.
- **Namen:** `progressText` und die Spieler-Anzeige nutzen `playerNames(params)` statt `PLAYER_NAMES`.
- Alle übrigen Regeln aus Stufe 2, Abschnitt 6.1, bleiben.

### 4.4 Statistik, Serie, Missionen
Keine Änderung. Bot-Aufnahmen haben `player: 1` und zählen deshalb nirgends mit.

## 5. Einstellungsblatt von X01

### 5.1 Beschreibung in der Spiele-Liste
Die Beschreibung von „X01“ lautet jetzt: „301 oder 501, Double-Out, allein, gegen einen Gast oder einen Bot.“

### 5.2 Aufbau des Blatts
1. „301“ / „501“ (wie Stufe 2).
2. „1 Leg“ / „Best of 3“ / „Best of 5“ (wie Stufe 2).
3. Neue Optionswahl **Gegner**: „Allein“ / „Gast“ / „Bot“ / „Dynamisch“. Sie ersetzt „Allein“ / „Gegen Gast“. Wegen der vier Optionen ist ihre Schrift 13 px statt 15 px. Standard: „Allein“.
4. Darunter ein Bereich, der vom Gegner abhängt (5.3 bis 5.5). Bei „Allein“ und „Gast“ ist er leer.
5. Hauptknopf „Starten“.

### 5.3 Wer anfängt
Beim Öffnen des Blatts wird einmal berechnet:
- `firstPlayer` = Anzahl aller X01-Sessions mit `opponent` `'bot'` oder `'dynamic'` (auch abgebrochene) modulo 2.
- Das gilt für „Bot“ und „Dynamisch“. Bei „Allein“ und „Gast“ ist `firstPlayer` 0.

### 5.4 Gegner „Bot“
- Überschrift „Stärke“ (15 px 800).
- Darunter 12 Chips „1“ bis „12“ in einem Raster mit 6 Spalten und 6 px Abstand, im Chip-Stil von Home (Stufe 2, Abschnitt 3.3).
- Vorauswahl: `botLevel` der zuletzt gestarteten X01-Session mit `opponent: 'bot'` (nach `startedAt`); gibt es keine: 4.
- Darunter „Bot {n} · Schnitt ca. {average}“ (15 px 700 `--muted`) mit `average` aus `BOT_LEVELS`.

### 5.5 Gegner „Dynamisch“
Der Bereich ist eine Fläche (Stil Stufe 2, Abschnitt 3.3). Ihr Inhalt kommt aus `dynamicStrength(alle Sessions, alle Aufnahmen, { start, legsToWin, firstPlayer })`.

**Gesperrt** (`unlocked: false`):
- „Noch gesperrt“ (17 px 900).
- „Der dynamische Bot wird nach 3 beendeten Spielen gegen einen normalen Bot freigeschaltet. Noch {gamesLeft}.“ (15 px 600 `--muted`).
- „Starten“ ist deaktiviert.

**Freigeschaltet:**
- „Schnitt ca. {average}“ (24 px 900).
- „Deine Gewinnchance: {chance} %“ (15 px 700).
- „Bilanz: {wins} Siege · {losses} Niederlagen“ (13 px 600 `--muted`).
- „Die Stärke wird vor jedem Spiel neu berechnet und bleibt im Spiel gleich.“ (13 px 600 `--muted`).

**Berechnen** – die Rechnung kann auf dem iPhone bis etwa eine Sekunde dauern:
- Sie läuft beim Wählen von „Dynamisch“ und bei jeder Änderung von „301“/„501“ oder der Legs, solange „Dynamisch“ gewählt ist.
- Ablauf:
  1. Text „Stärke wird berechnet …“ (15 px 600 `--muted`) anzeigen und „Starten“ deaktivieren.
  2. Mit `setTimeout(…, 0)` rechnen.
  3. Danach den Inhalt wie oben anzeigen.
- Jede Rechnung bekommt eine fortlaufende Nummer. Ein Ergebnis, dessen Nummer nicht mehr die neueste ist, wird verworfen.
- Das Ergebnis wird für den Start (5.6) aufbewahrt und dort nicht neu berechnet.

### 5.6 Start
Die Session bekommt `params = { start, legsToWin, players, opponent, botLevel, botSigma, botAverage, botSeed, firstPlayer }`:

| Gegner | `players` | `botLevel` | `botSigma` | `botAverage` | `botSeed` |
| --- | --- | --- | --- | --- | --- |
| „Allein“ (`'none'`) | 1 | `null` | `null` | `null` | `null` |
| „Gast“ (`'guest'`) | 2 | `null` | `null` | `null` | `null` |
| „Bot“ (`'bot'`) | 2 | gewählte Stufe | `sigma` der Stufe aus `BOT_LEVELS` | `average` der Stufe | `crypto.randomUUID()` |
| „Dynamisch“ (`'dynamic'`) | 2 | `null` | `sigma` aus 5.5 | `average` aus 5.5 | `crypto.randomUUID()` |

## 6. Der Bot in der Session (`js/ui/screens/session.js`)

### 6.1 Bot-Zug
Die Funktion `runBot()` in `session.js` läuft:
- direkt nach dem Start der Session
- nach jeder gespeicherten Aufnahme des Spielers

Sie tut nur etwas bei `opponent` `'bot'` oder `'dynamic'`. Dann gilt, solange `status.done` falsch ist und `status.player === 1`:
1. `k` = Anzahl der gespeicherten Aufnahmen dieser Session mit `player: 1`.
2. `throws = botVisit(status.rest, params.botSigma, botRng(params.botSeed, k))`.
3. Aufnahme speichern mit allen Feldern aus `botVisitFields(status.rest, throws)`. Dazu kommen:
   - `id` (`crypto.randomUUID()`), `sessionId`
   - `day` (Tag beim Speichern), `seq` (wie Stufe 1)
   - `context: 'x01'`, `player: 1`, `leg: status.board.leg`
   - `createdAt` (jetzt)
4. `evaluate` neu aufrufen.

Ist danach `status.done`, endet die Session wie in Stufe 1, Abschnitt 6 („Ende“). Weil Würfe aus `botRng(seed, k)` kommen, wirft der Bot nach einem „Rückgängig“ wieder genau dieselben Darts.

### 6.2 Eingabe
- Die Eingabe (Summe oder Pfeile, Checkout-Dialoge) gilt nur für deine Aufnahmen. Der Bot nutzt sie nie.
- Während der Bot wirft, gibt es keine Pause und keinen Dialog.

### 6.3 Rückgängig bei Bot-Spielen
Ersetzt Stufe 1, Abschnitt 6, „Rückgängig“, nur bei `opponent` `'bot'` und `'dynamic'`:

**Pfeile:**
- Hat die laufende Aufnahme Darts, wird der letzte entfernt.
- Ist sie leer:
  1. Alle gespeicherten Aufnahmen mit `player: 1` am Ende löschen.
  2. Dann die letzte Aufnahme mit `player: 0` löschen. Ihre Darts außer dem letzten werden zur laufenden Aufnahme; hat sie keine Darts, wird sie nur gelöscht.

**Summe:**
1. Alle gespeicherten Aufnahmen mit `player: 1` am Ende löschen.
2. Dann die letzte Aufnahme mit `player: 0` löschen.

**Deaktiviert:** Hat die laufende Aufnahme keine Darts und gibt es keine gespeicherte Aufnahme mit `player: 0`, ist „Rückgängig“ deaktiviert.

Nach „Rückgängig“ läuft `runBot()` nicht.

### 6.4 Abbrechen, Ende, unterbrochene Sessions
Wie Stufe 1 und 2. Eine abgebrochene Session hat `result: null` und zählt weder für die Freischaltung noch für die Bilanz.

## 7. Anzeige im Spiel

### 7.1 Spieler-Flächen von X01 (Stufe 2, Abschnitt 6.1, „Anzeige“)
- Name aus `playerNames(params)`.
- Unter „Legs {n} · Schnitt {x}“ kommt in **beiden** Flächen eine Zeile (13 px 700 `--muted`, eine Zeile, abgeschnitten mit „…“) mit der letzten Aufnahme dieses Spielers im laufenden Leg:
  - Mit Darts: die Kurzcodes mit „ · “ verbunden, dann „ = “ und die Summe. Bei Bust „ = Bust“. Beispiele: „T20 · S20 · S5 = 85“, „S20 · T19 · S5 = Bust“.
  - Summen-Eingabe ohne Darts: „{total}“ oder „Bust“.
  - Keine Aufnahme im laufenden Leg: „–“.
- Kurzcode eines Darts – neue Funktion `dartCode(dart)` in `js/ui/format.js` (exportiert, mit JSDoc):
  - daneben: „0“
  - Segment 25: „25“ bzw. „50“
  - sonst „S“, „D“ oder „T“ plus Segment, z. B. „T20“
- Die Zeile nutzen alle X01-Spiele, also auch „Allein“ und „Gast“.

### 7.2 Ergebnis-Bildschirm
Keine Änderung. Bot-Spiele zeigen wie Spiele gegen den Gast „Gewonnen {a}:{b}“ bzw. „Verloren {a}:{b}“.

## 8. README.md
Neuer Abschnitt „Bots“ mit drei Sätzen:
- 12 Stufen und dynamischer Bot in X01.
- Der Bot streut normalverteilt um sein Ziel.
- Die Stärke des dynamischen Bots wird vor jedem Spiel für eine Gewinnchance von 50 % berechnet.

Dazu ein Verweis auf `docs/auftrag-3.md`.

## 9. Tests

### 9.1 Neue Datei `tests/bot.test.js` (exakt dieser Code)
Die Datei läuft etwa 2 bis 3 Sekunden, weil sie Legs simuliert.

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fnv1a, mulberry32 } from '../js/logic/random.js';
import { evaluateCheckoutDarts } from '../js/logic/darts.js';
import {
  BOARD_ORDER,
  BOT_LEVELS,
  fieldAt,
  aimPoint,
  chooseAim,
  throwDart,
  botVisit,
  botVisitFields,
  botRng,
  sigmaForScoring,
  legAverageForSigma,
  playerScoringAverage,
  dynamicSigma,
  winChance,
  dynamicStrength
} from '../js/logic/bot.js';

const T = (n) => ({ segment: n, multiplier: 3 });
const S = (n) => ({ segment: n, multiplier: 1 });
const DB = { segment: 25, multiplier: 2 };

function legAverage(sigma, legs, seed) {
  const rng = mulberry32(fnv1a(seed));
  let darts = 0;
  for (let i = 0; i < legs; i++) {
    let rest = 501;
    for (;;) {
      const throws = botVisit(rest, sigma, rng);
      const result = evaluateCheckoutDarts(rest, throws);
      darts += throws.length;
      if (result.outcome === 'checkout') break;
      if (result.outcome === 'open') rest -= result.total;
    }
  }
  return (501 * legs * 3) / darts;
}

function session(i, opponent, completed, result) {
  return {
    id: 's' + i,
    mode: 'x01',
    startedAt: `2026-12-${String(10 + i).padStart(2, '0')}T10:00:00.000Z`,
    completed,
    result,
    params: { opponent }
  };
}

const scoringVisits = [];
for (let i = 0; i < 12; i++) {
  scoringVisits.push({
    context: 'x01',
    player: 0,
    restBefore: 501,
    total: 45,
    dartsThrown: 3,
    createdAt: `2026-12-10T10:${String(i).padStart(2, '0')}:00.000Z`
  });
}

test('fieldAt: Bull, Ring, Rand und Richtungen', () => {
  assert.deepEqual(fieldAt(0, 0), { segment: 25, multiplier: 2 });
  assert.deepEqual(fieldAt(0, 10), { segment: 25, multiplier: 1 });
  assert.deepEqual(fieldAt(0, 103), { segment: 20, multiplier: 3 });
  assert.deepEqual(fieldAt(0, 171), { segment: 0, multiplier: 0 });
  assert.deepEqual(fieldAt(150, 0), { segment: 6, multiplier: 1 });
  assert.deepEqual(fieldAt(0, -150), { segment: 3, multiplier: 1 });
  assert.deepEqual(fieldAt(-150, 0), { segment: 11, multiplier: 1 });
});

test('aimPoint trifft genau das Zielfeld', () => {
  for (const n of BOARD_ORDER) {
    for (const [letter, multiplier] of [['S', 1], ['D', 2], ['T', 3]]) {
      const point = aimPoint(letter + n);
      assert.deepEqual(fieldAt(point.x, point.y), { segment: n, multiplier });
    }
  }
});

test('chooseAim: Checkout-Wege und Vorbereitung', () => {
  const cases = [
    [170, 3, 'T20'], [110, 2, 'T20'], [107, 3, 'T19'], [100, 2, 'T20'], [81, 3, 'T15'],
    [61, 3, 'T7'], [60, 3, 'S20'], [50, 3, 'DB'], [41, 1, 'S1'], [40, 1, 'D20'],
    [3, 3, 'S1'], [2, 1, 'D1'], [501, 3, 'T20'], [159, 3, 'T20']
  ];
  for (const [rest, dartsLeft, target] of cases) assert.equal(chooseAim(rest, dartsLeft), target, `${rest}/${dartsLeft}`);
});

test('ohne Streuung trifft der Bot immer', () => {
  const rng = mulberry32(1);
  assert.deepEqual(throwDart('D16', 0, rng), { segment: 16, multiplier: 2 });
  assert.deepEqual(botVisit(501, 0, rng), [T(20), T(20), T(20)]);
  assert.deepEqual(botVisit(170, 0, rng), [T(20), T(20), DB]);
  assert.deepEqual(botVisit(32, 0, rng), [{ segment: 16, multiplier: 2 }]);
});

test('botVisitFields: Checkout 170', () => {
  const fields = botVisitFields(170, [T(20), T(20), DB]);
  assert.equal(fields.inputMode, 'darts');
  assert.equal(fields.total, 170);
  assert.equal(fields.dartsThrown, 3);
  assert.equal(fields.checkout, true);
  assert.equal(fields.bust, false);
  assert.equal(fields.checkoutAttempt, true);
  assert.equal(fields.doubleAttempts, 1);
  assert.equal(fields.restBefore, 170);
  assert.deepEqual(fields.darts[0], { target: null, segment: 20, multiplier: 3, points: 60, hit: null });
  assert.deepEqual(fields.darts[2], { target: 'DB', segment: 25, multiplier: 2, points: 50, hit: true });
});

test('botVisitFields: Bust auf 32', () => {
  const fields = botVisitFields(32, [S(16), S(16)]);
  assert.equal(fields.bust, true);
  assert.equal(fields.total, 0);
  assert.equal(fields.dartsThrown, 2);
  assert.equal(fields.doubleAttempts, 2);
  assert.equal(fields.darts[1].target, 'D8');
  assert.equal(fields.darts[1].hit, false);
});

test('botRng: gleiche Nummer, gleiche Würfe', () => {
  assert.deepEqual(botVisit(501, 15, botRng('abc', 4)), botVisit(501, 15, botRng('abc', 4)));
});

test('jede Bot-Stufe erreicht ihren Durchschnitt (±2)', () => {
  for (const level of BOT_LEVELS) {
    const average = legAverage(level.sigma, 4000, 'test|' + level.level);
    assert.ok(Math.abs(average - level.average) <= 2, `Stufe ${level.level}: ${average}`);
  }
});

test('Tabelle: Streuung und Durchschnitte', () => {
  assert.equal(sigmaForScoring(64.9), 15);
  assert.equal(legAverageForSigma(15), 54.2);
  assert.equal(sigmaForScoring(200), 4);
  assert.equal(sigmaForScoring(10), 100);
});

test('playerScoringAverage: nur eigene Aufnahmen ab Rest 182', () => {
  const visits = [
    ...scoringVisits,
    { context: 'x01', player: 1, restBefore: 501, total: 180, dartsThrown: 3, createdAt: '2026-12-11T10:00:00.000Z' },
    { context: 'x01', player: 0, restBefore: 100, total: 100, dartsThrown: 3, createdAt: '2026-12-11T10:01:00.000Z' }
  ];
  assert.equal(playerScoringAverage(visits), 45);
  assert.equal(playerScoringAverage([]), null);
});

test('dynamicSigma: Gewinnchance zwischen 42 und 58 %', () => {
  const games = [
    { start: 501, legsToWin: 1, firstPlayer: 0 },
    { start: 301, legsToWin: 1, firstPlayer: 1 },
    { start: 501, legsToWin: 2, firstPlayer: 0 }
  ];
  for (const sigmaPlayer of [10, 20, 35]) {
    for (const game of games) {
      const chance = winChance(sigmaPlayer, dynamicSigma(sigmaPlayer, game), game, 2000, 'test');
      assert.ok(chance >= 0.42 && chance <= 0.58, `${sigmaPlayer} ${JSON.stringify(game)}: ${chance}`);
    }
  }
});

test('dynamicStrength: gesperrt bis 3 beendete Bot-Spiele', () => {
  const game = { start: 501, legsToWin: 1, firstPlayer: 0 };
  const two = [session(1, 'bot', true, 1), session(2, 'bot', false, 0), session(3, 'guest', true, 1)];
  const locked = dynamicStrength(two, scoringVisits, game);
  assert.equal(locked.unlocked, false);
  assert.equal(locked.gamesLeft, 1);
  const three = [...two, session(4, 'bot', true, 1), session(5, 'bot', false, null)];
  const open = dynamicStrength(three, scoringVisits, game);
  assert.equal(open.unlocked, true);
  assert.equal(open.gamesLeft, 0);
  assert.ok(open.chance >= 45 && open.chance <= 55);
});

test('dynamicStrength: Siege machen den Bot stärker', () => {
  const game = { start: 501, legsToWin: 1, firstPlayer: 0 };
  const base = [session(1, 'bot', true, 1), session(2, 'bot', false, 0), session(4, 'bot', true, 1)];
  const before = dynamicStrength(base, scoringVisits, game);
  const won = [
    ...base,
    session(6, 'dynamic', true, 1),
    session(7, 'dynamic', true, 1),
    session(8, 'dynamic', true, 1),
    session(9, 'dynamic', false, 0)
  ];
  const after = dynamicStrength(won, scoringVisits, game);
  assert.equal(after.wins, 3);
  assert.equal(after.losses, 1);
  assert.ok(after.sigma < before.sigma);
});
```

### 9.2 Ergänzungen in `tests/modes.test.js`
- `x01Opponent({ players: 2 })` → `'guest'`, `x01Opponent({ players: 1 })` → `'none'`, `x01Opponent({ players: 2, opponent: 'bot' })` → `'bot'`.
- `playerNames({ opponent: 'bot', botLevel: 7, players: 2 })` → `['Ich', 'Bot 7']`, `playerNames({ opponent: 'dynamic', players: 2 })` → `['Ich', 'Dyn. Bot']`, `playerNames({ players: 2 })` → `['Ich', 'Gast']`.
- X01 zu zweit, 501, `legsToWin` 2, `firstPlayer: 1`, ohne Aufnahmen: `status.player` = 1. Nach einem Leg, das Spieler 1 mit `checkout: true` gewinnt: `status.player` = 0 (Leg 2 beginnt Spieler 0).
- Der bestehende Test aus Stufe 2 „Leg 2 beginnt Spieler 1“ bleibt unverändert grün (ohne `firstPlayer`).

## 10. Neue und geänderte Dateien

Neu:
- `js/logic/bot.js`
- `tests/bot.test.js`
- `docs/auftrag-3.md`

Geändert:
- `js/logic/modes.js`
- `js/ui/format.js`
- `js/ui/screens/session.js`
- die Datei des X01-Einstellungsblatts (wo es in Stufe 2 gebaut wurde)
- `tests/modes.test.js`, `sw.js`, `package.json`, `README.md`

## 11. Wo Stufe 1 und 2 offen lassen, gilt
- Gegen den Bot gilt die Optionswahl „Summe“ / „Pfeile“ nur für dich.
- Die Zeile „Letzte“ mit den Chips (Stufe 2, Abschnitt 3.6) zeigt deine Summen, weil der Bildschirm nur bei deinem Wurf auf Eingabe wartet.
- Wird die App während eines Bot-Spiels geschlossen, gilt die Regel für unterbrochene Sessions aus Stufe 1. Das Spiel wird nicht fortgesetzt.

## 12. Schritte und Commits

1. `js/logic/bot.js` und `tests/bot.test.js` exakt übernehmen. `npm test` muss grün sein. Commit „Stufe 3, Schritt 1: Bot-Logik“.
2. `modes.js`: `x01Opponent`, `playerNames`, Regel `firstPlayer`, Namen in X01. Tests aus 9.2 ergänzen. Commit „Stufe 3, Schritt 2: X01 mit Bot-Gegner“.
3. Einstellungsblatt von X01 nach Abschnitt 5, mit Freischaltung und Berechnung des dynamischen Bots. Commit „Stufe 3, Schritt 3: Bot-Auswahl“.
4. Session: `runBot()`, Rückgängig nach 6.3, Anzeige nach 7.1 mit `dartCode`. Commit „Stufe 3, Schritt 4: Bot im Spiel“.
5. Version 3.0.0, `APP_SHELL`, `README.md`. Commit „Stufe 3, Schritt 5: Version 3.0.0“.
6. Abnahme nach Abschnitt 13, gefundene Fehler beheben. Commit „Stufe 3, Schritt 6: Abnahme“.

## 13. Abnahme-Checkliste

1. `npm test` läuft ohne Fehler, alle Tests aus Stufe 1 und 2 inklusive.
2. `js/logic/bot.js` und `tests/bot.test.js` sind Zeichen für Zeichen gleich mit Abschnitt 3 und 9.1.
3. Die Browser-Konsole zeigt keine Fehler.
4. X01 gegen „Bot“ mit Stufe 1, 6 und 12 je einmal bis zum Ergebnis gespielt, in Summe und in Pfeilen. Der Bot wirft sofort, wenn er dran ist, auch zu Beginn eines Legs, das er anfängt.
5. Die Spieler-Flächen zeigen die letzte Aufnahme beider Spieler, z. B. „T20 · S20 · S5 = 85“.
6. „Rückgängig“ nach einem Bot-Wurf nimmt den Bot-Wurf und deine Aufnahme davor zurück. Gibst du dieselbe Aufnahme erneut ein, wirft der Bot dieselben Darts wie vorher.
7. Bei zwei Bot-Spielen nacheinander fängt einmal du und einmal der Bot an.
8. „Dynamisch“ ist gesperrt und zeigt „Noch {n}.“, bis 3 Spiele gegen normale Bots beendet sind. Abgebrochene Spiele zählen nicht.
9. Danach zeigt „Dynamisch“ Stärke, Gewinnchance (etwa 50 %) und Bilanz. Die Berechnung zeigt kurz „Stärke wird berechnet …“ und friert die App nicht länger als etwa eine Sekunde ein.
10. Die Stärke im Blatt ist genau die, mit der das Spiel läuft (`params.botSigma`, `params.botAverage`), und ändert sich während des Spiels nicht.
11. Nach einem Sieg gegen den dynamischen Bot steigt die Bilanz, und die Stärke für das nächste Spiel wird neu berechnet.
12. Bot-Aufnahmen erscheinen nicht in Statistik, Serie, Missionen oder Pfad.
13. Alte X01-Spiele aus Stufe 2 (allein und gegen Gast) laufen und zeigen sich unverändert.
14. Version 3.0.0 steht in den Einstellungen, `CACHE_NAME` ist `oche-3.0.0`, `js/logic/bot.js` steht in `APP_SHELL`; die App funktioniert offline.
15. Kein Text der Oberfläche weicht von diesem Auftrag ab.
