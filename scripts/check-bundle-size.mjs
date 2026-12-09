import console from 'node:console';
import { readdirSync, readFileSync } from 'node:fs';
import process from 'node:process';
import { URL } from 'node:url';
import { gzipSync } from 'node:zlib';

// Count every emitted client entry and shared chunk so splitting cannot hide growth.
const assets = new URL('../dist/client/_astro/', import.meta.url);
const chunks = readdirSync(assets)
  .filter((name) => name.endsWith('.js'))
  .sort();
if (!chunks.length)
  throw new Error('Build the Astro client before checking its JavaScript budget.');

const kib = 1024;
const rows = chunks.map((name) => {
  const bytes = readFileSync(new URL(name, assets));
  return { name, raw: bytes.length, gzip: gzipSync(bytes).length };
});
const totals = rows.reduce((sum, row) => ({ raw: sum.raw + row.raw, gzip: sum.gzip + row.gzip }), {
  raw: 0,
  gzip: 0,
});

function checkSize({ name, raw, gzip }, rawLimit, gzipLimit) {
  console.log(
    name,
    (raw / kib).toFixed(1),
    '/',
    rawLimit,
    'KiB raw,',
    (gzip / kib).toFixed(1),
    '/',
    gzipLimit,
    'KiB gzip'
  );
  if (raw > rawLimit * kib || gzip > gzipLimit * kib) {
    console.error('JavaScript budget exceeded:', name);
    process.exitCode = 1;
  }
}

for (const row of rows) checkSize(row, 250, 80);
checkSize({ name: 'All client JavaScript', ...totals }, 850, 250);
