export const IMPOSSIBLE_SUMS = [163, 166, 169, 172, 173, 175, 176, 178, 179];
export const BOGEY_TWO_DARTS = [99, 102, 103, 105, 106, 108, 109];
export const BOGEY_THREE_DARTS = [159, 162, 163, 165, 166, 168, 169];
export const QUICK_SUMS = [26, 41, 45, 60, 81, 85, 100, 140, 180];

/**
 * Punkte eines Darts.
 * @param {number} segment 0–20 oder 25 (0 = daneben).
 * @param {number} multiplier 0–3 (0 = daneben; bei 25 nur 1 oder 2).
 * @returns {number} Punkte.
 */
export function dartPoints(segment, multiplier) {
  if (segment === 0 || multiplier === 0) return 0;
  if (segment === 25) return multiplier === 2 ? 50 : 25;
  return segment * multiplier;
}

/**
 * Prüft, ob ein Dart das Ziel trifft.
 * @param {string} target Zielcode (`S20`, `D16`, `T19`, `N5`, `B`, `DB`).
 * @param {number} segment Getroffenes Segment.
 * @param {number} multiplier Multiplikator.
 * @returns {boolean} true bei Treffer.
 */
export function isHit(target, segment, multiplier) {
  if (target === 'B') return segment === 25 && multiplier >= 1;
  if (target === 'DB') return segment === 25 && multiplier === 2;
  const kind = target[0];
  const number = Number(target.slice(1));
  if (segment !== number) return false;
  if (kind === 'S') return multiplier === 1;
  if (kind === 'D') return multiplier === 2;
  if (kind === 'T') return multiplier === 3;
  return multiplier >= 1;
}

/**
 * Anzeigename eines Ziels.
 * @param {string} target Zielcode.
 * @returns {string} Anzeigename, z. B. „Doppel 16“.
 */
export function targetLabel(target) {
  if (target === 'B') return 'Bull';
  if (target === 'DB') return 'Bullseye';
  const number = target.slice(1);
  switch (target[0]) {
    case 'S': return `Single ${number}`;
    case 'D': return `Doppel ${number}`;
    case 'T': return `Triple ${number}`;
    default: return number;
  }
}

/**
 * Prüft, ob eine Summe mit drei Darts möglich ist.
 * @param {number} total Summe einer Aufnahme.
 * @returns {boolean} true, wenn ganze Zahl von 0 bis 180 und nicht unmöglich.
 */
export function isValidVisitSum(total) {
  return Number.isInteger(total) && total >= 0 && total <= 180 && !IMPOSSIBLE_SUMS.includes(total);
}

/**
 * Prüft, ob ein Rest mit einem Doppel beendet werden kann.
 * @param {number} rest Restpunkte.
 * @returns {boolean} true für 2, 4, …, 40 und 50.
 */
export function isDoubleFinish(rest) {
  return rest === 50 || (rest >= 2 && rest <= 40 && rest % 2 === 0);
}

/**
 * Prüft, ob ein Rest mit genau der Anzahl Darts auscheckbar ist.
 * @param {number} rest Restpunkte.
 * @param {number} darts Anzahl Darts (1, 2 oder 3).
 * @returns {boolean} true, wenn Auschecken möglich ist.
 */
export function canCheckout(rest, darts) {
  if (darts === 1) return isDoubleFinish(rest);
  if (darts === 2) return rest >= 2 && rest <= 110 && !BOGEY_TWO_DARTS.includes(rest);
  if (darts === 3) return rest >= 2 && rest <= 170 && !BOGEY_THREE_DARTS.includes(rest);
  return false;
}

/**
 * Wertet Darts auf einen Checkout-Rest der Reihe nach aus.
 * @param {number} rest Rest vor dem ersten Dart.
 * @param {Array<{segment: number, multiplier: number}>} darts Darts, höchstens 3.
 * @returns {{outcome: 'checkout'|'bust'|'open', total: number, doubleAttempts: number, dartsUsed: number}} Ergebnis.
 */
export function evaluateCheckoutDarts(rest, darts) {
  let current = rest;
  let total = 0;
  let doubleAttempts = 0;
  let dartsUsed = 0;
  for (const dart of darts) {
    dartsUsed++;
    if (isDoubleFinish(current)) doubleAttempts++;
    const points = dartPoints(dart.segment, dart.multiplier);
    current -= points;
    total += points;
    if (current === 0 && dart.multiplier === 2) {
      return { outcome: 'checkout', total, doubleAttempts, dartsUsed };
    }
    if (current <= 1) {
      return { outcome: 'bust', total: 0, doubleAttempts, dartsUsed };
    }
  }
  return { outcome: 'open', total, doubleAttempts, dartsUsed };
}

/**
 * Zielcode für den nächsten Dart auf einen Rest.
 * @param {number} rest Restpunkte.
 * @returns {string|null} `DB` bei 50, `D{n}` bei geradem Rest von 2 bis 40, sonst null.
 */
export function dartTargetForRest(rest) {
  if (rest === 50) return 'DB';
  if (rest >= 2 && rest <= 40 && rest % 2 === 0) return `D${rest / 2}`;
  return null;
}
