/**
 * 32-Bit-Hash (FNV-1a) eines Textes.
 * @param {string} text Eingabetext.
 * @returns {number} Hash als vorzeichenlose 32-Bit-Zahl.
 */
export function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Zufallszahlengenerator (Mulberry32).
 * @param {number} seed Startwert.
 * @returns {() => number} Funktion, die bei jedem Aufruf eine Zahl in [0, 1) liefert.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Wählt ein Element der Liste.
 * @param {Array} list Nicht leere Liste.
 * @param {() => number} rng Zufallsfunktion mit Werten in [0, 1).
 * @returns {*} Gewähltes Element.
 */
export function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}
