import console from 'node:console';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const defaultBundleDirectory = path.resolve(scriptDirectory, '../dist/client/_astro');

export const BUNDLE_BUDGETS = {
  chunkKiB: 250,
  chunkGzipKiB: 80,
  totalKiB: 850,
  totalGzipKiB: 250,
};

export function auditBundleSize(bundleDirectory = defaultBundleDirectory) {
  if (!fs.existsSync(bundleDirectory)) {
    throw new Error(`${bundleDirectory} does not exist. Run the Astro build first.`);
  }

  const chunks = fs
    .readdirSync(bundleDirectory)
    .filter((file) => file.endsWith('.js'))
    .sort()
    .map((file) => {
      const content = fs.readFileSync(path.join(bundleDirectory, file));
      return {
        file,
        sizeBytes: content.length,
        gzipBytes: zlib.gzipSync(content).length,
      };
    });

  if (chunks.length === 0) {
    throw new Error(`No JavaScript chunks found in ${bundleDirectory}.`);
  }

  const totals = chunks.reduce(
    (result, chunk) => ({
      sizeBytes: result.sizeBytes + chunk.sizeBytes,
      gzipBytes: result.gzipBytes + chunk.gzipBytes,
    }),
    { sizeBytes: 0, gzipBytes: 0 }
  );
  const failures = [];

  for (const chunk of chunks) {
    if (chunk.sizeBytes / 1024 > BUNDLE_BUDGETS.chunkKiB) {
      failures.push(`${chunk.file} exceeds ${BUNDLE_BUDGETS.chunkKiB} KiB`);
    }
    if (chunk.gzipBytes / 1024 > BUNDLE_BUDGETS.chunkGzipKiB) {
      failures.push(`${chunk.file} exceeds ${BUNDLE_BUDGETS.chunkGzipKiB} KiB gzip`);
    }
  }

  if (totals.sizeBytes / 1024 > BUNDLE_BUDGETS.totalKiB) {
    failures.push(`total JavaScript exceeds ${BUNDLE_BUDGETS.totalKiB} KiB`);
  }
  if (totals.gzipBytes / 1024 > BUNDLE_BUDGETS.totalGzipKiB) {
    failures.push(`total gzip JavaScript exceeds ${BUNDLE_BUDGETS.totalGzipKiB} KiB`);
  }

  return { chunks, totals, failures };
}

function printReport({ chunks, totals, failures }) {
  console.log('\nJavaScript bundle budget');
  console.log(
    `Per chunk: ${BUNDLE_BUDGETS.chunkKiB} KiB raw / ${BUNDLE_BUDGETS.chunkGzipKiB} KiB gzip`
  );
  console.log(
    `All client chunks: ${BUNDLE_BUDGETS.totalKiB} KiB raw / ${BUNDLE_BUDGETS.totalGzipKiB} KiB gzip\n`
  );
  console.log(`${'Chunk'.padEnd(44)} ${'Raw KiB'.padStart(10)} ${'Gzip KiB'.padStart(10)} Status`);
  console.log('-'.repeat(78));

  for (const chunk of chunks) {
    const rawKiB = chunk.sizeBytes / 1024;
    const gzipKiB = chunk.gzipBytes / 1024;
    const status =
      rawKiB > BUNDLE_BUDGETS.chunkKiB || gzipKiB > BUNDLE_BUDGETS.chunkGzipKiB ? 'EXCEEDED' : 'OK';
    console.log(
      `${chunk.file.padEnd(44)} ${rawKiB.toFixed(2).padStart(10)} ${gzipKiB.toFixed(2).padStart(10)} ${status}`
    );
  }

  const rawTotalKiB = totals.sizeBytes / 1024;
  const gzipTotalKiB = totals.gzipBytes / 1024;
  const totalStatus =
    rawTotalKiB > BUNDLE_BUDGETS.totalKiB || gzipTotalKiB > BUNDLE_BUDGETS.totalGzipKiB
      ? 'EXCEEDED'
      : 'OK';

  console.log('-'.repeat(78));
  console.log(
    `${'TOTAL'.padEnd(44)} ${rawTotalKiB.toFixed(2).padStart(10)} ${gzipTotalKiB.toFixed(2).padStart(10)} ${totalStatus}`
  );

  if (failures.length > 0) {
    console.error(
      `\nBundle budget failed:\n${failures.map((failure) => `- ${failure}`).join('\n')}`
    );
    return false;
  }

  console.log('\nBundle sizes are within budget.');
  return true;
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';

if (invokedPath === pathToFileURL(fileURLToPath(import.meta.url)).href) {
  try {
    if (!printReport(auditBundleSize())) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
