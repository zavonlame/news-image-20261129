// news-image-20261129 — "THE WORLD TODAY", Sunday 29 November 2026.
// The entry is a pre-rendered 1024x1024 front page (entry.png beside this file).
// This program only verifies it and copies it to the grader's output dir.
// Node 22, standard library only. No network, no Chrome, no entry.txt.

import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, 'entry.png');
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const DEST = join(OUT_DIR, 'entry.png');

const MAX_BYTES = 1048576;
const WANT_W = 1024;
const WANT_H = 1024;

// --- read and check the picture ------------------------------------------------
const bytes = readFileSync(SOURCE);
if (bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} cap`);
}
if (bytes.length < 33) {
  throw new Error(`entry.png is only ${bytes.length} bytes, too short to be a PNG`);
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < PNG_MAGIC.length; i++) {
  if (bytes[i] !== PNG_MAGIC[i]) throw new Error('entry.png is not a PNG (bad magic)');
}
if (bytes.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('entry.png has no IHDR chunk');
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== WANT_W || height !== WANT_H) {
  throw new Error(`entry.png is ${width}x${height}, expected ${WANT_W}x${WANT_H}`);
}
const iend = Buffer.from([0x49, 0x45, 0x4e, 0x44]);
if (bytes.subarray(bytes.length - 8, bytes.length - 4).compare(iend) !== 0) {
  throw new Error('entry.png is missing its IEND trailer');
}

// --- copy, then prove the copy is identical ------------------------------------
copyFileSync(SOURCE, DEST);
const copied = readFileSync(DEST);
const hashOf = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
if (hashOf(copied) !== hashOf(bytes)) {
  throw new Error('output entry.png differs from the source after copy');
}
console.log(`copied entry.png (${bytes.length} bytes, ${width}x${height}) sha256 ${hashOf(bytes)}`);
