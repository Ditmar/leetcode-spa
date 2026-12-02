# X-004: Piston proof of concept

This is an administrative smoke test for a disposable, self-hosted Piston engine.
It sends fixed programs over HTTP; the client never runs submitted code locally.
The production adapter, queue and grading implementation belong in the API repo.
See [ADR-004](../../decisions/ADR-004-code-runner.md).

**Current status:** verified against real self-hosted Piston on 2026-12-02.
All four languages passed five executions each on Docker Desktop / WSL2.
See [the measured report](results.json), [environment details](environment.json)
and [timeout/output probes](limits-results.json). These are local measurements,
not production VM benchmarks. No cloud resources were provisioned for this run.

## Prerequisites

- A disposable Linux x86_64 VM, Docker Engine and Compose v2, with pure cgroup v2.
- Node.js 20.3+ on the HTTP client machine; no npm packages are required.
- Outbound HTTPS access to GHCR/GitHub for the image and language packages.
- On Windows, install Docker Desktop with its WSL2 Linux backend first. Confirm
  `docker info` reports Linux and cgroup v2. The recorded Desktop environment passed;
  if Piston cannot initialize cgroups, use the Linux VM instead of weakening isolation.

Official setup references: [Piston](https://github.com/engineer-man/piston#getting-started),
[Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/) and
[Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/).
The privileged engine should run only on a host reserved for this purpose.

## Start and install languages

From the repository root:

```sh
docker info
docker compose -f docs/poc/piston/compose.yaml config
docker compose -f docs/poc/piston/compose.yaml up -d
docker compose -f docs/poc/piston/compose.yaml logs --tail=50 piston
node docs/poc/piston/poc.mjs packages
node docs/poc/piston/poc.mjs install
node docs/poc/piston/poc.mjs check
```

Wait for the engine to finish starting before running the client. If the logs
report missing cgroup controllers, stop here and correct the host. The installer
uses `GET /api/v2/packages`, then `POST /api/v2/packages` for missing exact
versions. Its deadline is ten minutes per package, separate from execution limits.
If an installation request times out, inspect the engine before retrying because
the server may still be installing. Existing packages are retained in a named volume.

| SPA language | Package name | Execution language | Pinned version |
| ------------ | ------------ | ------------------ | -------------- |
| `javascript` | `node`       | `javascript`       | `20.11.1`      |
| `python`     | `python`     | `python`           | `3.12.0`       |
| `java`       | `java`       | `java`             | `15.0.2`       |
| `cpp`        | `gcc`        | `c++`              | `10.2.0`       |

These match package definitions in the inspected upstream source. The installer
must still confirm availability in the live package index. They are PoC pins, not
a recommendation to deploy old runtime versions to production without review.

The exact map, filenames and programs are in [runtimes.json](runtimes.json).
Java uses a non-public `Main` class because this package renames its source file
before Java source-mode execution. `gcc` provides `c++`; it is not the execution
language name. The image digest is fixed in [compose.yaml](compose.yaml).

## Run and measure

```sh
node docs/poc/piston/poc.mjs run docs/poc/piston/results.local.json
```

Success requires all four languages, all five attempts, zero exit codes, no
signals or failure statuses, empty stderr and exactly `hi\n` on stdout. Compilation
must also succeed when a compile stage exists. Any failure makes the command
exit nonzero. Missing runtimes fail before execution. Inspect the report, not only
the terminal PASS/FAIL lines.

The report includes exact runtime inventory, request limits, raw compile/run
responses and HTTP wall time for each attempt, plus median and maximum. It
does not estimate CPU time or memory. Engine metrics, when returned, remain in
the raw responses. Five sequential requests are smoke evidence, not a load test.

Run the two bounded limit probes after the smoke test:

```sh
node docs/poc/piston/poc.mjs limits docs/poc/piston/limits-results.local.json
node docs/poc/piston/poc.mjs run docs/poc/piston/recovery.local.json
```

The probes send an infinite Python loop and a fixed 20,000-character ASCII print
to Piston. They require `TO` and `OL` respectively, with termination signals and
bounded stdout. The following smoke run checks that the engine still works.
These requests use the same enforced resource limits; they never execute locally.

Capture the environment alongside the report:

```sh
docker version
docker info
docker compose -f docs/poc/piston/compose.yaml images
```

On Linux also record `uname -a`, `lscpu` and `free -m`. Review these outputs for
host-specific information before sharing. Add the reviewed report and host
description to the PR and replace the pending rows in the ADR with actual data.
Local reports are ignored to avoid committing machine details accidentally.
The committed [results.json](results.json) preserves the first five attempts per
language, including the initial invocation. It is not replaced by faster reruns.

The default endpoint is `http://127.0.0.1:2000`. To reach your own remote VM,
keep its port private and use an SSH tunnel in a separate terminal:

```sh
ssh -N -L 2000:127.0.0.1:2000 user@your-vm
```

Alternatively set `PISTON_URL` to your authenticated HTTPS proxy origin and
`PISTON_TOKEN` to its Bearer token through the shell environment. Never commit
tokens. Package installation must use an admin tunnel because the worker proxy
must block `/api/v2/packages`. The client rejects redirects and insecure token use.

## Update and rollback

1. List available packages with `node docs/poc/piston/poc.mjs packages`.
2. Select an exact version and edit [runtimes.json](runtimes.json). Review its
   language metadata and lifecycle; do not use `*` or silently pick latest.
3. Install it with `install`, then run `check` and the full four-language `run`.
   Keep older packages until validation and the worker configuration rollout finish.
4. For engine updates, resolve the official image's digest, review the source and
   vulnerabilities, update [compose.yaml](compose.yaml), then use `up -d` and rerun
   smoke and abuse checks. Record the new digest and raw results in the PR.
5. Roll back by restoring the previous image digest and runtime map and recreating
   the container. For incompatible package/storage changes, restore a verified
   volume backup or reinstall old packages on a fresh disposable volume.

To uninstall a retired package, an administrator can send
`DELETE /api/v2/packages` with JSON `{"language":"python","version":"<old-version>"}`
through the local/admin endpoint, only after confirming no worker references it.
Updates are explicit and reviewed, not automatic runtime upgrades.

To stop the PoC while retaining installed packages:

```sh
docker compose -f docs/poc/piston/compose.yaml down
```

## Isolation validation still required

The local infinite-loop and ASCII stdout probes passed. Before production,
API-030/CD-018 must repeat them on the target VM and also record oversized stderr,
Unicode output, memory exhaustion, bounded process creation, network access and
filesystem access. Run these only on the disposable engine host with host
monitoring. Confirm recovery by rerunning the smoke test.

The network probe must fail to reach both external and internal/metadata targets;
the HTTP engine itself still needs its administrative network. A readable sandbox
`/etc/passwd` alone does not prove host escape: Piston exposes a container `/etc`.
Verify that a host-only sentinel file and other submissions' files remain inaccessible.
The API must stay healthy throughout; that check requires the separate API repo.

The Compose limits and a successful `hi` test are not sufficient to certify this
privileged engine for hostile production workloads.
