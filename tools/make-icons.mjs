import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

/**
 * CRC32 über Bytes.
 * @param {Buffer} buffer Daten.
 * @returns {number} Prüfsumme.
 */
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Baut einen PNG-Chunk.
 * @param {string} type Vierstelliger Typ.
 * @param {Buffer} data Inhalt.
 * @returns {Buffer} Chunk mit Länge und Prüfsumme.
 */
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/**
 * Begrenzt einen Wert auf 0 bis 1.
 * @param {number} value Wert.
 * @returns {number} Begrenzter Wert.
 */
function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Zeichnet das Icon als RGBA-Pixel.
 * @param {number} size Kantenlänge in Pixeln.
 * @returns {Buffer} Rohdaten mit Filterbyte 0 je Zeile.
 */
function drawIcon(size) {
  const outer = 0.36 * size;
  const inner = outer - 0.07 * size;
  const dot = 0.09 * size;
  const middle = (size - 1) / 2;
  const background = [0x2f, 0x6b, 0x4f];
  const rowLength = size * 4 + 1;
  const raw = Buffer.alloc(rowLength * size);
  for (let y = 0; y < size; y++) {
    raw[y * rowLength] = 0;
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x - middle, y - middle);
      const ring = clamp01(outer + 0.5 - distance) * clamp01(distance - inner + 0.5);
      const cover = Math.max(ring, clamp01(dot + 0.5 - distance));
      const offset = y * rowLength + 1 + x * 4;
      for (let c = 0; c < 3; c++) raw[offset + c] = Math.round(background[c] + (255 - background[c]) * cover);
      raw[offset + 3] = 255;
    }
  }
  return raw;
}

/**
 * Erzeugt eine PNG-Datei (RGBA, quadratisch).
 * @param {number} size Kantenlänge in Pixeln.
 * @returns {Buffer} PNG-Bytes.
 */
function makePng(size) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(drawIcon(size))),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

mkdirSync(new URL('../icons/', import.meta.url), { recursive: true });
for (const size of [180, 192, 512]) {
  writeFileSync(new URL(`../icons/icon-${size}.png`, import.meta.url), makePng(size));
}
