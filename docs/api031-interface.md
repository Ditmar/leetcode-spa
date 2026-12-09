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

## Review readiness

Review this PR (#501) together with backend #167. Both are components of API-031
(api-leetcode#85); this interface must not close that ticket independently.
Readiness for review is separate from approval and deployment. The backend
contract must be deployed before this interface; Piston, RabbitMQ and migrations
must be validated in the target environment before execution is enabled there.

| User flow                            | Review evidence                                                                                                                                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigate list to problem             | UUID/detail contract and lowercase difficulty tests; real browser proof. Display number never replaces UUID.                                                                                                                  |
| Edit and choose a supported language | Shared controlled CodeMirror, configured JS/Python starters, per-language saved drafts and UTF-8 size checks.                                                                                                                 |
| Run and Submit                       | Actual edited code, authenticated BFF and queued polling; public examples for Run and complete stored cases for Submit.                                                                                                       |
| Recover a saved request              | Repeated clicks are single-flight; polling can resume by saved ID without a duplicate POST; unmount aborts requests.                                                                                                          |
| Read results safely                  | Strict public/private result union, pass/fail-only private rows, bounded console output and final system_error explanation. Public execution failures receive an empty actualOutput string from the API when no value exists. |
| Reopen history and use mobile panels | Owner history is problem-scoped, refreshable and paginated; browser proof includes reload, saved draft and execution surviving panel changes.                                                                                 |

The existing MUI Fragment/React act test warnings, Astro's unsupported-file
warnings for the catalog files under pages/ProblemList, and the shared-editor
bundle-size warning remain visible. They are not hidden or presented as new API-031 failures.
The full local suite passes; these inherited warnings do not establish that the
target Piston environment has been verified.

## Rebase and shared editor reconciliation (2026-12-09)

Backend api-leetcode#167 is merged into next (7cb5282). This interface is rebased
on SPA next 77477c569 and keeps SPA-017's SSR list, filters, navigation and error
states as well as SPA-028's direct/enveloped home statistics and upstream errors.
Canonical UUIDs remain route identifiers; display numbers are rendered separately.

The complete CodeEditor directory and its pinned dependencies/lockfile match
SPA-019 #500 at a07accc6c. The editor PR is still open: coordinate its merge before
merging this interface, then rebase again so the editor no longer appears twice.
No second editor implementation or merge of another contributor's PR is implied.
The actual destination Piston/broker/migration checks and execution gates remain
unchanged. Previous browser evidence is retained; this rebase does not claim a
new browser or target-environment run.
