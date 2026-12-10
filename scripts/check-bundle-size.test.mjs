import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';

// eslint-disable-next-line import/extensions -- Node ESM requires explicit local extensions.
import { auditBundleSize, BUNDLE_BUDGETS } from './check-bundle-size.mjs';

const temporaryDirectories = [];

function createBundleDirectory() {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'spa035-bundle-'));
  temporaryDirectories.push(directory);
  return directory;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe('bundle size audit', () => {
  it('reports individual and combined raw and gzip sizes', () => {
    const directory = createBundleDirectory();
    writeFileSync(path.join(directory, 'main.js'), 'console.log("app")');

    const result = auditBundleSize(directory);

    assert.equal(result.chunks.length, 1);
    assert.equal(result.chunks[0].file, 'main.js');
    assert.equal(result.totals.sizeBytes, result.chunks[0].sizeBytes);
    assert.equal(result.totals.gzipBytes, result.chunks[0].gzipBytes);
    assert.deepEqual(result.failures, []);
  });

  it('fails when an individual chunk exceeds the raw size budget', () => {
    const directory = createBundleDirectory();
    writeFileSync(
      path.join(directory, 'large.js'),
      Buffer.alloc((BUNDLE_BUDGETS.chunkKiB + 1) * 1024, 97)
    );

    const result = auditBundleSize(directory);

    assert.ok(result.failures.includes(`large.js exceeds ${BUNDLE_BUDGETS.chunkKiB} KiB`));
  });

  it('fails when an individual chunk exceeds the gzip size budget', () => {
    const directory = createBundleDirectory();
    writeFileSync(
      path.join(directory, 'large.js'),
      randomBytes((BUNDLE_BUDGETS.chunkGzipKiB + 1) * 1024)
    );

    const result = auditBundleSize(directory);

    assert.ok(result.failures.includes(`large.js exceeds ${BUNDLE_BUDGETS.chunkGzipKiB} KiB gzip`));
  });

  it('fails when the combined output exceeds the total gzip budget', () => {
    const directory = createBundleDirectory();
    const chunk = randomBytes(70 * 1024);
    for (let index = 0; index < 4; index += 1) {
      writeFileSync(path.join(directory, `chunk-${index}.js`), chunk);
    }

    const result = auditBundleSize(directory);

    assert.ok(
      result.failures.includes(`total gzip JavaScript exceeds ${BUNDLE_BUDGETS.totalGzipKiB} KiB`)
    );
  });
});
