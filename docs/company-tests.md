# SPA-026 company tests

## Implemented flow

The catalog `/tests` has API-backed search/company/difficulty filters, pagination,
loading/error/retry states and cancellation. `/tests/:id` displays the description
and inspects the current session before offering a session-bound resume link to
`/tests/:id/attempt?sessionId=...`. A failed recovery never creates a new session.
The route refuses to switch silently to a different session.

Explicit start is implemented with confirmation, a fresh session check before
POST, a double-click latch, and an acknowledgement-bound redirect. Only API-033's
exact legacy 404/message pair `No active session found` confirms absence; missing
routes, generic 404s, authentication and network errors all block creation. A
retry after an ambiguous start response checks for the created session first.
Replace the legacy text discriminator with a machine-readable code when available.

New starts remain off by default (`COMPANY_TEST_START_ENABLED=false`): turn this
server-side switch on only after the real API completion checks below pass.
No deployed setting is changed by this PR. The backend must additionally make
start atomic/idempotent across devices; a frontend precheck cannot prevent two
different devices from racing API-033's unconditional session creation.

`TestAttempt` integrates restored answers, question navigation, single/multiple
choice controls, serialized debounced autosave, retry, the leave guard, manual
submit confirmation, expiry submission and the returned score/breakdown. The
transport and shared programming editor are injected. Programming tests cannot
submit while that editor is absent. No competing editor is introduced.

SPA-019's implementation is now present on `feature/leetcode-394` at `703d19ade`,
but is not in `next`. Its low-level controlled `CodeEditor` can be reused after
integration; its draft-owning `CodeEditorPanel` should not own exam session state.
The current shared editor has no disabled/read-only prop, so its integration
must also prevent edits during submission and expiry.

### Prepared editor integration

`createAttemptEditor` adapts the shared controlled editor to the session-owned
answer state. Language changes retain code; unsupported restored languages are
not silently replaced. An inert boundary and callback guard prevent both user
interaction and late edits while submission/expiry locks the answer. Exam code
is never passed through the shared panel's local-draft storage.

The combined SPA-019 `703d19ade` + SPA-026 `6729d420e` integration was tested in
an isolated local worktree. Two broken imports in SPA-019's `shared.ts` were
redirected to the existing user-service types and submission-language constants.
The actual CodeMirror editor was exercised through edit → autosave → submit;
the test also verifies that late callbacks cannot alter the submitted snapshot.
This validates the frontend/editor integration only, not the real grading API.
The combined typechecks and production build passed. The shared editor bundle
still triggers Vite's chunk-size warning, and its panel tests retain existing
React act warnings; those are not being hidden by configuration changes.

`docs/integration/spa019-editor.patch` contains the import fixes, lazy editor
wiring and the real-editor integration test. It deliberately is not applied to
this branch: the editor source/dependencies are not yet merged into `next`.
After SPA-019 is integrated, rebase, inspect the patch against that actual head,
then run `git apply --check docs/integration/spa019-editor.patch` before applying
it. If SPA-019 has already fixed the imports, omit those obsolete hunks. Run the
real-editor test, both typechecks and build again. Keep the start gate off until
the backend acceptance checks also pass.

`createApi033AttemptTransport` validates the current #144 response formats and
connects the mounted attempt route to session/questions/save/submit. Its current
legacy bridge handles single selections only and refuses MULTIPLE questions or
multi-selection answers before a lossy request can occur. The UI-level integrated
transport tests exercise multiple selections independently of this known backend
limitation. Do not treat those mocked tests as proof of backend compatibility.

The BFF adds exact GET session/questions/results, PUT answers and POST start/submit
routes. Normal token forwarding and mutation CSRF checks still apply; no wildcard
or arbitrary test administration endpoint is exposed. The start switch is a UI
release gate, not an authorization boundary; API authentication remains required.

`/tests/results/:submissionId` independently loads the owner-scoped persisted
result, so refresh/reopening keeps the review. It displays points, percentage,
70% pass threshold (matching API-033), submission time and each question's answer,
correct options and awarded points. Nullable grades show pending instead of an
invented failure. User content is rendered as text. Missing/foreign, signed-out
and unavailable results are distinct from successful retrieval; no fake result
replaces an error. Late responses for an old ID are ignored and aborted.

## Persistence and timing

`AutosaveQueue` snapshots answers, coalesces by question, serializes requests,
retains edits made during a request, and preserves failed batches for retry.
Acknowledged chunks are not resent. Batches are limited to 100 answers and
256 KiB UTF-8 JSON; the complete API request is also size-checked.

Manual submission flushes pending changes before submitting a full answer
snapshot. At expiry the full snapshot is submitted directly, so a late autosave
cannot block finalization. Expiry attempts run once; failure is visible and an
explicit retry retains the answers. No success is fabricated if the API fails.
Editing is locked during submission and after expiry.

Timing comes from the server remaining seconds and performance.now, subtracting
request transit; the wall clock is not used. Focus/reconnection resynchronizes
timing for the same session without replacing locally edited answers. Abort
controllers and timers are cleaned up on unmount. The leave guard stays active
until submission is confirmed. Browser close warnings are best effort, not a
substitute for server autosave/recovery.

## Completion blockers

This ticket remains incomplete and Draft. API-033 #144 at caf9609 and API-015
#158 at 4949adb were verified as not included in API next (dcbbe9b).

| Requirement                 | Remaining work                                                                                                                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start to result             | Start, resume and persistent result routes are implemented. Integrate SPA-019's editor, verify the real API flow and then enable new starts.                                      |
| Multiple selection recovery | Unify API-033 selectedOption:string with API-015 selectedOptions:string[] across save/resume/submit.                                                                              |
| Expiry and no answers       | API-033 rejects expired sessions and empty submissions. Server finalization must handle expiry and zero-score completion without relying on browser delivery before the deadline. |
| Programming results         | API-033 awards points only for MCQ. Connect the real grader before promising programming completion.                                                                              |

Evidence: [API-033 controller](https://github.com/Ditmar/api-leetcode/blob/caf9609/src/tests/infraestructure/controller/TestController.ts),
[submission use case](https://github.com/Ditmar/api-leetcode/blob/caf9609/src/tests/application/submit-test/SubmitTestUseCase.ts),
[API-015 question DTO](https://github.com/Ditmar/api-leetcode/blob/4949adb/src/tests/application/dtos/public-question.dto.ts).

Completion requires real API tests for start → edit → save → refresh → submit →
result, including multiple choice, programming, zero answers and expiry. Keep
#401 open until these pass. Company options currently come from loaded pages;
there is no exhaustive company metadata endpoint. Pagination still follows the
current API data/pagination shape; migrate its parser with ADR-003 when needed.
