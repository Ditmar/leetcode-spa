# API-031 problem execution interface

Companion to [API-031 backend PR #167](https://github.com/Ditmar/api-leetcode/pull/167), part of Ditmar/api-leetcode#85.

The problem list and detail loader use API-029 UUIDs; display numbers are labels only. Responses are validated before presentation. JSON examples show their public input without inventing an expected answer. The server client accepts API_BASE_URL with or without a trailing /api, consistently with the BFF.

Problem execution reuses the shared SPA-019 CodeMirror editor, preserving its original commits. Only configured JavaScript/Python function starters are offered. Run evaluates examples; Submit evaluates the complete stored suite. Both use the authenticated BFF, asynchronously poll the saved request, retain the draft and block duplicate sends. A saved request whose polling fails can be checked again by ID without another POST. Unmounting cancels requests. Mobile tabs and viewport changes keep the editor mounted while execution continues.

Private result rows expose only pass/fail. Infrastructure failure shows system_error with a try-again-later explanation. Owner-only history is paginated, refreshable and scoped to the current UUID; runs are excluded by the API. No token or private test answer is stored by the interface.

## Verification

- 643 tests passed across 72 files; source and test typechecks, ESLint and production build passed.
- Contract tests cover UUID navigation, the actual list envelope, missing public expected answers, redacted results, system_error, malformed queue IDs, code-size limits in UTF-8, client-case stripping and cancellation.
- Component checks cover edited-code submission, one request across repeated clicks, recovery without duplicate POST, and unmount cancellation.
- Real browser proof with the API-031/API-029 backend, real PostgreSQL/RabbitMQ and restricted Docker execution: synthetic-account sign-in, list-to-detail, JavaScript example Run, JavaScript/Python accepted Submits, private-case redaction, persisted owner history after reload, saved draft, and completion while switching mobile panels.

The backend contains the reusable local-browser fixture and [detailed reproduction/evidence](https://github.com/Ditmar/api-leetcode/blob/feature/api-leetcode-85/docs/api031-integration-verification.md). This validates the full local interface-to-worker path. Configured Piston, broker and migrations still need ppd validation before enabling execution there. No production flag, deployment or merge was performed.
