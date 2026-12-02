# ADR-004: Self-hosted Piston with a RabbitMQ worker

## Status

**Architecture accepted in X-004 on 2026-10-06; local four-language PoC verified.**

Research and local execution: 2026-12-02. JavaScript, Python, Java and C++ each
passed five real executions through self-hosted Piston on Docker Desktop / WSL2.
Timeout and ASCII stdout-limit probes also passed. See the committed
[execution results](../poc/piston/results.json),
[limit results](../poc/piston/limits-results.json) and
[host description](../poc/piston/environment.json).
Production VM provisioning, cost agreement and the full abuse suite remain with CD-018.

Depends on [X-001](../development-plan/tickets/cross/X-001-define-mvp-scope.md).
The architecture below records the decision supplied in
[X-004](../development-plan/tickets/cross/X-004-choose-code-execution-engine.md).
The VM sizing and production limits still require validation on the target VM.

## Context

The ticket reports that the API currently marks programming answers as incorrect
instead of executing them. This SPA repository does not contain that API use case.
The SPA supports `javascript`, `python`, `java` and `cpp`, and already measures
the source size as UTF-8 bytes, with a maximum of 65,536 bytes in
[the submissions service](../../src/services/submissions/submissionsService.ts).

User programs must never execute inside the API or Astro process. Their output
is untrusted; the worker must decide correctness outside the execution sandbox.

## Decision

Use **self-hosted Piston on a dedicated Linux VM with Docker**. Use **RabbitMQ**
for application jobs and a separate worker process for execution and grading.
Keep the API and SPA on Railway. Never expose Piston directly to the browser.

```text
Browser -> Astro BFF -> API -> save pending submission -> RabbitMQ
                                                        |
                                                        v
                                                     Worker
                                                        |
                                                        v
                                                Piston on dedicated VM
                                                        |
                                                        v
                         Worker compares output -> save final result

Browser -> Astro BFF -> GET /api/submissions/:id -> API -> saved result
```

The `/api` prefix follows [ADR-003](ADR-003-api-contract.md). The API returns
`202 Accepted` with a pending submission. Hidden expected outputs stay with the
worker; Piston receives source and test input only. An infrastructure failure
becomes `system_error`, not `wrong_answer`.

Piston is MIT licensed. Its public endpoint requires authorization since
2026-02-15; this project will not depend on that endpoint. See the
[official project documentation](https://github.com/engineer-man/piston#public-api).

## Railway feasibility and alternatives

| Option                   | Can it run on our Railway services?                                                                                       | Decision                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Self-hosted Piston       | Not with the documented privileged Docker setup. Run it on the VM; Railway services can call its protected HTTP endpoint. | Chosen: small execution API, with job ownership in our worker.                                                                                               |
| Self-hosted Judge0       | Its standard server and worker containers also require privileged mode.                                                   | Rejected: adds Redis, PostgreSQL and its own worker system alongside our planned RabbitMQ flow.                                                              |
| Hosted execution service | Calling an external HTTPS API from Railway is feasible; its execution infrastructure is external.                         | Rejected for this phase: provider quotas, pricing and source-code transfer become additional dependencies. No hosted plan has been purchased or benchmarked. |
| Custom Docker executor   | The proposed Docker-daemon-based runner needs host control unavailable to a normal Railway service.                       | Deferred to API-045: isolation, cleanup, patching and resource enforcement would become our implementation responsibility.                                   |

Railway supports [Dockerfile builds](https://docs.railway.com/builds/dockerfiles),
which does not imply control over the host Docker daemon. The
[Railway privileged-mode support thread](https://station.railway.com/feedback/allow-services-to-be-run-in-privileged-m-8c66b22b)
includes an employee response confirming the limitation. This is documentation
and support evidence, not a deployment experiment in our Railway account.
Piston's [upstream Compose file](https://github.com/engineer-man/piston/blob/master/docker-compose.yaml)
and Judge0's [upstream Compose file](https://github.com/judge0/judge0/blob/master/docker-compose.yml)
show their privileged-container requirements. Reassess if Railway adds support.

Piston does have an in-memory concurrency wait list; it does not replace durable
RabbitMQ jobs, acknowledgements, retries or submission persistence.

## Initial execution policy

These are the limits used for the local PoC, not production capacity guarantees.
The [PoC Compose configuration](../poc/piston/compose.yaml) sets server limits;
the [HTTP client](../poc/piston/poc.mjs) sends explicit execution limits.

| Resource                      | Policy                                                                           | Enforcement owner                                                       |
| ----------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Source code                   | 65,536 UTF-8 bytes total                                                         | SPA and API; adapter rechecks before sending                            |
| Generated harness plus source | Separate 256 KiB total budget                                                    | API-044 / worker; never silently consume the student's source allowance |
| Test stdin                    | 64 KiB per execution initially                                                   | Worker / adapter                                                        |
| Compilation                   | 10,000 ms wall time and CPU time                                                 | Piston                                                                  |
| Execution                     | 3,000 ms wall time and CPU time                                                  | Piston                                                                  |
| Compilation memory            | 512 MiB (536,870,912 bytes)                                                      | Piston                                                                  |
| Execution memory              | 256 MiB (268,435,456 bytes); Java 512 MiB                                        | Piston, per-language Java override                                      |
| Output                        | 16 KiB per stream per stage; at most 64 KiB across stdout/stderr and compile/run | Piston buffer setting plus adapter UTF-8 byte checks                    |
| HTTP response                 | 1 MiB while streaming, before parsing JSON                                       | Adapter / PoC client                                                    |
| Execution HTTP deadline       | 20 seconds                                                                       | Adapter / PoC client; this is not CPU time                              |
| Processes                     | 64 per sandbox                                                                   | Piston                                                                  |
| Open files                    | 256 per sandbox                                                                  | Piston                                                                  |
| Individual created file       | 10 MiB configured ceiling                                                        | Piston; not a total filesystem quota                                    |
| Parallel jobs                 | One initially                                                                    | Piston; worker prefetch/concurrency must match                          |
| Network from user programs    | Disabled for compilation and execution                                           | `PISTON_DISABLE_NETWORKING=true` / Isolate                              |

Piston's output accumulator is not a strict UTF-8 byte counter for all Unicode
text; the adapter must enforce the byte limit independently and bound response
reading. Do not store the combined `output` field in addition to `stdout` and
`stderr`. Killing a request on the client does not cancel a server job; Piston's
own time limits must remain active.

Java's pinned package uses source-file execution, so compilation can occur in
the run stage. Validate its three-second deadline and 512 MiB allowance on the VM;
do not remove limits to make the smoke test pass. Exact package definitions are
in [the runtime map](../poc/piston/runtimes.json).

The inspected source exposes these controls in
[config.js](https://github.com/engineer-man/piston/blob/de2b365ac759670a3a0d13ea208a0869a92c7e64/api/src/config.js)
and implements isolation and output collection in
[job.js](https://github.com/engineer-man/piston/blob/de2b365ac759670a3a0d13ea208a0869a92c7e64/api/src/job.js).
The configuration and entrypoint were also read directly from the pinned image's
source layer; this static inspection is not proof of runtime enforcement.

## Deployment boundary and cost

Propose a **DigitalOcean Basic Regular x86 VM: 2 vCPU, 4 GiB RAM, 80 GiB disk**
for the initial single-job deployment. Dedicated here means a VM reserved for
Piston, not dedicated physical CPU hardware. This size leaves room for the OS,
Piston and one compiler/JVM; actual capacity remains to be measured.

The [official Droplet price table](https://www.digitalocean.com/pricing/droplets)
lists **USD 24/month**, **USD 0.03571/hour** and 4,000 GiB included transfer for
that plan, checked on 2026-12-02. Budget USD 24/month for compute before taxes,
backups, extra transfer and other services. Five hours at the published hourly
equivalent are approximately USD 0.18; this is an estimate, not a bill. The
Piston software license adds no per-run fee. Railway worker, RabbitMQ, API and
SPA costs are separate and must be included by CD-018.

Provider and spend are **proposed, not provisioned or approved**. CD-018 explicitly
assigns cost agreement with the teacher. A local PoC needs no paid VM.

Production requirements for CD-018:

- Use a dedicated Linux x86_64 host with pure cgroup v2. Do not put databases,
  RabbitMQ, production credentials or the Docker socket inside Piston.
- Bind Piston to loopback. For a Railway worker, expose only an authenticated
  TLS reverse proxy or a private tunnel. Allow only `/api/v2/execute` and
  `/api/v2/runtimes`; block package administration and WebSocket execution.
- `PISTON_TOKEN` is a proxy Bearer token, not built-in Piston authentication.
  Apply an IP allow list where a stable worker egress address is available.
- Package installation needs outbound access from the engine administrator;
  the sandbox network remains disabled. Protect the host separately with a firewall.
- Review image/runtime age and vulnerabilities before production. The pinned
  upstream image reports a 2025-02-08 build; the PoC is not a production security sign-off.
- Enable host security updates and rerun smoke/abuse tests after engine, kernel
  or runtime changes. Verify no public access to port 2000 from outside the VM.

## Reproducible PoC and evidence

Follow [the PoC runbook](../poc/piston/README.md) to start Piston, install exact
packages, run five sequential `hi` requests per language and export JSON evidence.
The image is pinned by digest. Language versions are explicit; package existence
and installation are checked before any execution. No student source is executed
by the Node.js client.

| Language   | Version    | Successful runs | Median HTTP wall time | Maximum HTTP wall time |
| ---------- | ---------- | --------------- | --------------------- | ---------------------- |
| JavaScript | 20.11.1    | 5/5             | 218.44 ms             | 1,089.20 ms            |
| Python     | 3.12.0     | 5/5             | 110.08 ms             | 240.90 ms              |
| Java       | 15.0.2     | 5/5             | 1,349.53 ms           | 1,617.88 ms            |
| C++        | GCC 10.2.0 | 5/5             | 1,056.33 ms           | 5,727.69 ms            |

All programs returned exactly `hi\n`, no stderr and exit code zero. The first C++
request included 5,421 ms of compilation reported by Piston, within the ten-second
compile limit. Java uses the run stage for source compilation. Download and
installation time are excluded; the initial invocation of each language is included.
Piston returned `cpu_time`, `wall_time` and `memory` in the raw stage results.
The inspected engine serializes time in milliseconds and memory as its reported
byte value; retain these separately from client HTTP timing.

The local environment used an AMD Ryzen 5 7535HS, 12 logical CPUs, 7.32 GiB host
RAM and 3.49 GiB available to Docker. Docker Desktop 4.100.1, Engine 29.9.3,
Compose 5.7.1 and WSL2 kernel 6.6.87.2 used cgroup v2. These are local smoke
measurements; they do not establish latency or capacity for the proposed cloud VM.

| Check                                                               | Current evidence                                                                       |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Exact package installation and runtime inventory                    | All four pinned versions installed and verified                                        |
| Infinite Python loop                                                | `TO` / `SIGKILL`; 3,132.13 ms HTTP wall time, 3,102 ms engine wall time                |
| Python prints 20,000 ASCII characters                               | `OL` / `SIGKILL`; 100.13 ms HTTP wall time; stdout remained within the configured cap  |
| Memory exhaustion, Unicode output, network and filesystem isolation | Configuration only; real abuse verification remains open                               |
| Cloud cost of this local run                                        | USD 0; no cloud resources provisioned; existing hardware/electricity/internet excluded |
| VM invoice / actual monthly cost                                    | No resources purchased; published estimate above                                       |

The observed timeout includes scheduler/enforcement overhead beyond the nominal
3,000 ms limit. The output limit interrupts execution rather than guaranteeing a
16 KiB prefix of stdout. These behaviors must be handled by API-030.
A subsequent smoke run passed all 20 requests after the limit probes. The timing
table above preserves the original run, not the faster warmed-up recovery run.

Record host OS/kernel, architecture, CPU/RAM, Docker version, image digest and
runtime inventory with the real report. The first request is included separately
in the raw samples; median and maximum include all five samples. HTTP wall time
includes transport, waiting, compilation and execution, and is not CPU time.
Preserve engine metrics when present; do not invent memory usage when absent.

The four-language execution criterion is met locally; the evidence is ready for
review. The full abuse suite belongs to API-030/CD-018 and remains a production
gate even though the smoke tests pass.

## Handoff to API-030

1. Define `CodeRunner` in the API domain with language, files, stdin and limits;
   return separate compile/run results including stdout, stderr, code, signal,
   optional status and optional metrics. Add `FakeCodeRunner` for unit tests.
2. Implement `PistonCodeRunner` using `POST {PISTON_URL}/api/v2/execute`. Use the
   runtime map from this PoC as the initial configuration, and verify it against
   `GET /api/v2/runtimes` at startup. `PISTON_URL` is an origin without `/api/v2`.
3. Validate UTF-8 size, generated filenames, language allow list and positive
   finite limits. Never accept arbitrary limits, paths or shell commands from the
   browser. Send source only as JSON file content. Add config to API-011.
4. Check compilation before execution: the inspected endpoint can copy a failed
   compile result into `run` for compatibility. Preserve both raw stages.
5. Map `TO` to `time_limit_exceeded`, failed compilation to `compile_error`, and
   execution failure to `runtime_error`. `OL`/`EL` indicate an output-limit failure.
   Do not assume every `SIGKILL` is a timeout: it may indicate memory or another
   termination. Retain metadata; ambiguous failures must not be labeled as timeouts.
6. Retry only connection failures and HTTP 5xx, at most twice with short bounded
   backoff. Do not retry HTTP 4xx, deadline expiry or user-program failures.
   A retry can duplicate execution; submission writes must remain idempotent.
7. Return infrastructure errors for unavailable Piston or malformed responses.
   Measure HTTP wall time separately from optional engine time/memory metrics.
8. Keep harness generation in API-044, submissions in API-031, queue/worker logic
   in API-043 and deployment in CD-018. The adapter does not implement RabbitMQ.

See [API-030](../development-plan/tickets/api/API-030-code-runner-integration.md),
[API-044](../development-plan/tickets/api/API-044-test-harness-and-output-comparison.md) and
[CD-018](../development-plan/tickets/cd/CD-018-deploy-piston-rabbitmq-and-worker.md) for ownership.
