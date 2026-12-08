# SPA-026 company tests

## Integrated behavior

`/tests` provides API search, company/difficulty filters and pagination.
`/tests/:id` inspects the current session, confirms a new attempt and resumes the
same session after an ambiguous start response. Missing routes, authentication
errors and network failures never trigger an automatic start.

`/tests/:id/attempt?sessionId=...` restores single/multiple selections and code,
shows server-derived remaining time, serializes debounced autosaves and retains
failed saves for retry. A bound URL cannot silently switch to another session.
Navigation, submission confirmation and the leave warning preserve pending edits.

The actual SPA-019 controlled CodeMirror editor is included through its original
branch history. `createAttemptEditor` connects it to session state without using
the panel's local draft storage. Language changes preserve code; an inert boundary
and callback guard lock editing during submission and after expiry. The editor
loads lazily. Its existing large-chunk build warning remains visible.

The API contract uses `selectedOptions: string[]` throughout save, resume, submit
and results. SINGLE and MULTIPLE questions retain their distinct selection modes.
The BFF exposes exact session/questions/results reads, answer writes and
start/submit operations with existing authentication and CSRF checks.

`/tests/results/:submissionId` retrieves the owner-scoped persisted score,
70% pass threshold, submission time and question breakdown. Reopening a completed
attempt also retrieves its existing result instead of creating another attempt.
Answers and code render as text; unavailable results remain visible errors.

## Backend integration and release

### Review and merge prerequisites

PR #498 is awaiting the team's explicit decision on the proposed BFF `/tests/*`
routes and the merge of the shared SPA-019 editor in PR #500. Share editor fixes
with #500 first; after it merges, rebase #498 on `next` and remove the editor
implementation from this PR's diff. Do not merge this integration ahead of #500.
Issue #401 is linked in the Development sidebar and must remain open until both
repositories meet acceptance. If SPA-031 #494 merges first, replace the attempt
and result page `<main>` wrappers with `<div>` so AppLayout owns the only main
landmark. The current AppLayout does not yet provide that landmark.

`COMPANY_TEST_START_ENABLED` is listed in the README's server-only environment
table and in `leetcode-cd/apps/leetcode-spa/variables.example.env`, disabled by
default. That template documents configuration; it does not enable Railway.

### Editor dependency verification (2026-12-08)

SPA-019 #500 at `fb5ee2bc8` now includes the canonical language-list re-export,
the direct `@codemirror/commands` dependency and the same exact editor dependency
versions used here. SPA-026's complete `src/component-catalog/CodeEditor/`
directory is aligned with that head, including its original `fn()` Storybook
handler and draft-storage comment. The Yarn lockfile is also identical; the
application version remains owned by each branch's release history.

The focused editor and exam-bridge suite passed 20 tests across five files.
`RealEditorIntegration.test.tsx` renders the real CodeMirror component, edits its
document, checks session autosave, rejects late edits during submission and
displays the transport result. Its API transport is a test double; this is not
new browser, live API or Piston evidence. Yarn's offline frozen-lockfile install
also passed. Existing editor-panel React `act` warnings remain visible.

This alignment removes the remaining editor differences between the branches,
but does not remove its implementation from #498's diff against `next` yet.
Wait for #500 to merge before rebasing and removing that duplicated diff. The
team's `/tests/*` decision and backend release validation remain pending.

The companion API branch `feature/api-leetcode-85-spa026-integration` reconciles
API-033 #144, API-015 #158 and API-030 #120 while preserving their authorship.
It provides atomic/idempotent starts and submissions, exact-set choice grading,
programming grading through the isolated CodeRunner, and persisted results.
An expired submission grades only answers saved before the deadline; late edits
cannot change the score. Empty attempts complete with zero points. A durable
server poller finalizes expired attempts even after the browser closes and retries
execution outages without discarding answers or inventing a zero grade.

Deploy that API and its Prisma migrations first. Configure its Piston endpoint
and supported runtimes, and verify execution in the target environment. Then set
`COMPANY_TEST_START_ENABLED=true` in the SPA environment. This server-side switch
is a release gate, not authorization; its committed default remains false.
No production deployment or setting was changed during development.

## Persistence and timing

`AutosaveQueue` snapshots answers, coalesces by question, serializes requests,
retains edits made during a request and preserves failed batches. Acknowledged
chunks are not resent. Batches are limited to 100 answers and 256 KiB UTF-8 JSON;
the complete submit request is also size checked.

Manual submission flushes pending edits. Expiry sends the current snapshot once,
but the API deliberately uses only already-saved answers after the deadline.
A failed request remains retryable. Server remaining seconds and performance.now
avoid dependence on the student's wall clock. Focus/reconnection refreshes timing
without replacing local edits, and discovers a server-completed result.
Browser close warnings are best effort; server persistence/finalization provides
recovery when the page is closed.

## Verification

A real local browser run used the full SPA, API and isolated PostgreSQL database:
start, single choice, multiple choice, edit the real CodeMirror editor, autosave,
reopen the session, submit, retrieve the persisted breakdown and reopen the closed
attempt. The result was 6/6 points, 100%, with all three answers recovered.
Programming execution used actual restricted Node/Python Docker containers through
the CodeRunner interface. This validates integration and execution; it does not
claim to validate the production Piston deployment.

The companion API tests additionally cover concurrent starts/submissions,
foreign-user access, zero answers, expiry, late edits, server finalization and
real JavaScript/Python execution. The optional historic API-015 fixture tests
require their separate database and are not included in that evidence.

Run `yarn typecheck`, `yarn test:run`, `yarn lint`, `yarn format:check` and
`yarn build` before review. Shared editor panel tests have existing React act
warnings. Company choices come from the complete active-test catalog metadata, independently of the current page, search, difficulty or selected company. Companies with no active tests are excluded. Both PRs still require review and merge.
