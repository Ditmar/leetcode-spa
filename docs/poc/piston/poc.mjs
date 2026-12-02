import { Buffer } from 'node:buffer';
import { readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { URL } from 'node:url';

const runtimes = JSON.parse(await readFile(new URL('./runtimes.json', import.meta.url), 'utf8'));
const limits = {
  compile_timeout: 10000,
  compile_cpu_time: 10000,
  run_timeout: 3000,
  run_cpu_time: 3000,
  compile_memory_limit: 536870912,
  run_memory_limit: 268435456,
};
const maxCodeBytes = 65536;
const maxStreamBytes = 16384;
const command = process.argv[2] ?? 'run';
const reportPath = process.argv[3];
const baseUrl = new URL(process.env.PISTON_URL ?? 'http://127.0.0.1:2000');
if (!['http:', 'https:'].includes(baseUrl.protocol) || baseUrl.username || baseUrl.password) {
  throw new Error('PISTON_URL must be an HTTP(S) origin without embedded credentials.');
}
if (baseUrl.pathname !== '/' || baseUrl.search || baseUrl.hash) {
  throw new Error('PISTON_URL must contain only the origin, without /api/v2.');
}
if (process.env.PISTON_TOKEN && baseUrl.protocol !== 'https:') {
  throw new Error('Use HTTPS when sending PISTON_TOKEN.');
}

async function request(path, body, timeoutMs = 20000) {
  const controller = new globalThis.AbortController();
  const timeout = delay(timeoutMs, undefined, { signal: controller.signal })
    .then(() => controller.abort())
    .catch(() => {});
  try {
    const response = await globalThis.fetch(new URL(`/api/v2/${path}`, baseUrl), {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.PISTON_TOKEN
          ? { Authorization: `Bearer ${process.env.PISTON_TOKEN}` }
          : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      redirect: 'error',
    });
    // Bound the response while reading it, before JSON.parse allocates its objects.
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.byteLength;
      if (bytes > 1048576) {
        controller.abort();
        throw new Error('Piston response exceeds 1 MiB.');
      }
      chunks.push(chunk);
    }
    if (!response.ok) throw new Error(`Piston ${path}: HTTP ${response.status}`);
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } finally {
    controller.abort();
    await timeout;
  }
}

async function checkRuntimes() {
  const installed = await request('runtimes');
  if (!Array.isArray(installed)) throw new Error('Invalid runtimes response.');
  for (const [name, runtime] of Object.entries(runtimes)) {
    if (
      !installed.some(
        (item) => item.language === runtime.language && item.version === runtime.version
      )
    ) {
      throw new Error(
        `Missing ${name}: ${runtime.language}@${runtime.version}. Run install first.`
      );
    }
  }
  return installed;
}

function successful(stage) {
  return (
    stage?.code === 0 &&
    stage.signal == null &&
    (stage.status == null || stage.status === 'OK') &&
    stage.stderr === ''
  );
}

async function main() {
  if (!['install', 'check', 'run', 'packages', 'limits'].includes(command)) {
    throw new Error('Usage: node poc.mjs [packages|install|check|run|limits] [report.json]');
  }
  if (command === 'packages') {
    process.stdout.write(`${JSON.stringify(await request('packages'), null, 2)}\n`);
    return;
  }
  if (command === 'install') {
    const available = await request('packages');
    if (!Array.isArray(available)) throw new Error('Invalid packages response.');
    for (const runtime of Object.values(runtimes)) {
      const pkg = available.find(
        (item) => item.language === runtime.package && item.language_version === runtime.version
      );
      if (!pkg) throw new Error(`Package unavailable: ${runtime.package}@${runtime.version}`);
      if (pkg.installed) continue;
      process.stdout.write(`Installing ${runtime.package}@${runtime.version}\n`);
      await request('packages', { language: runtime.package, version: runtime.version }, 600000);
    }
  }
  const installed = await checkRuntimes();
  if (command === 'limits') {
    const probes = [
      { name: 'infinite-loop', content: 'while True:\n    pass\n', expectedStatus: 'TO' },
      { name: 'oversized-stdout', content: 'print("x" * 20000)\n', expectedStatus: 'OL' },
    ];
    const results = [];
    for (const probe of probes) {
      const started = performance.now();
      const result = await request('execute', {
        language: runtimes.python.language,
        version: runtimes.python.version,
        files: [{ name: 'main.py', content: probe.content }],
        stdin: '',
        args: [],
        ...limits,
      });
      const passed =
        result.language === runtimes.python.language &&
        result.version === runtimes.python.version &&
        result.run?.status === probe.expectedStatus &&
        result.run.signal === 'SIGKILL' &&
        typeof result.run.stdout === 'string' &&
        Buffer.byteLength(result.run.stdout, 'utf8') <= maxStreamBytes;
      results.push({
        name: probe.name,
        source: probe.content,
        expectedStatus: probe.expectedStatus,
        httpWallMs: performance.now() - started,
        passed,
        result,
      });
      process.stdout.write(`${probe.name}: ${passed ? 'PASS' : 'FAIL'}\n`);
    }
    const passed = results.every((result) => result.passed);
    const json = `${JSON.stringify({ measuredAt: new Date().toISOString(), limits, results, passed }, null, 2)}\n`;
    if (reportPath) await writeFile(reportPath, json);
    else process.stdout.write(json);
    if (!passed) process.exitCode = 1;
    return;
  }
  if (command !== 'run') {
    process.stdout.write('All four pinned runtimes are installed.\n');
    return;
  }

  const report = {
    measuredAt: new Date().toISOString(),
    clientNode: process.version,
    limits,
    maxCodeBytes,
    maxStreamBytes,
    installed,
    results: [],
    passed: false,
  };
  for (const [name, runtime] of Object.entries(runtimes)) {
    const samples = [];
    for (let attempt = 1; attempt <= 5; attempt++) {
      const started = performance.now();
      try {
        if (Buffer.byteLength(runtime.content, 'utf8') > maxCodeBytes) {
          throw new Error('Source exceeds 65536 UTF-8 bytes.');
        }
        const result = await request('execute', {
          language: runtime.language,
          version: runtime.version,
          files: [{ name: runtime.filename, content: runtime.content }],
          stdin: '',
          args: [],
          ...limits,
          run_memory_limit: runtime.run_memory_limit ?? limits.run_memory_limit,
        });
        const passed =
          result.language === runtime.language &&
          result.version === runtime.version &&
          (result.compile === undefined || successful(result.compile)) &&
          successful(result.run) &&
          result.run.stdout === 'hi\n' &&
          [result.compile, result.run]
            .filter(Boolean)
            .every((stage) =>
              ['stdout', 'stderr'].every(
                (stream) =>
                  typeof stage[stream] === 'string' &&
                  Buffer.byteLength(stage[stream], 'utf8') <= maxStreamBytes
              )
            );
        samples.push({ attempt, httpWallMs: performance.now() - started, passed, result });
      } catch (error) {
        samples.push({
          attempt,
          httpWallMs: performance.now() - started,
          passed: false,
          error: error.message,
        });
        break;
      }
    }
    const sorted = samples.map((sample) => sample.httpWallMs).sort((a, b) => a - b);
    const passed = samples.length === 5 && samples.every((sample) => sample.passed);
    report.results.push({
      language: name,
      version: runtime.version,
      runMemoryBytes: runtime.run_memory_limit ?? limits.run_memory_limit,
      passed,
      medianHttpWallMs: sorted[Math.floor(sorted.length / 2)],
      maxHttpWallMs: sorted[sorted.length - 1],
      samples,
    });
    process.stdout.write(`${name}@${runtime.version}: ${passed ? 'PASS' : 'FAIL'}\n`);
  }
  report.passed = report.results.every((result) => result.passed);
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (reportPath) await writeFile(reportPath, json);
  else process.stdout.write(json);
  if (!report.passed) process.exitCode = 1;
}

main().catch((error) => {
  process.stderr.write(
    `Piston PoC failed: ${error.message} (${error.cause?.code ?? 'see runbook'})\n`
  );
  process.exitCode = 1;
});
