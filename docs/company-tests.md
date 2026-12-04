# SPA-026 company tests

## Implemented flow

The catalog `/tests` has API-backed search/company/difficulty filters, pagination,
loading/error/retry states and cancellation. `/tests/:id` displays the description
and links to `/tests/:id/attempt` to recover an existing session. A failed recovery
never creates a new session. No automatic or replacement start is implemented.

`TestAttempt` integrates restored answers, question navigation, single/multiple
choice controls, serialized debounced autosave, retry, the leave guard, manual
submit confirmation, expiry submission and the returned score/breakdown. The
transport and shared programming editor are injected. Programming tests cannot
submit while that editor is absent. No competing editor is introduced.

`createApi033AttemptTransport` validates the current #144 response formats and
connects the mounted attempt route to session/questions/save/submit. Its current
legacy bridge handles single selections only and refuses MULTIPLE questions or
multi-selection answers before a lossy request can occur. The UI-level integrated
transport tests exercise multiple selections independently of this known backend
limitation. Do not treat those mocked tests as proof of backend compatibility.

The BFF adds exact GET session/questions, PUT answers and POST submit routes.
Normal token forwarding and mutation CSRF checks still apply; no wildcard,
start endpoint or arbitrary test administration endpoint is exposed.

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

| Requirement                 | Remaining work                                                                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Start to result             | Integrate a safe explicit start flow, SPA-019 editor and persistent result route, then verify against the real API. Current route only resumes existing sessions and shows the returned result inline. |
| Multiple selection recovery | Unify API-033 selectedOption:string with API-015 selectedOptions:string[] across save/resume/submit.                                                                                                   |
| Expiry and no answers       | API-033 rejects expired sessions and empty submissions. Server finalization must handle expiry and zero-score completion without relying on browser delivery before the deadline.                      |
| Programming results         | API-033 awards points only for MCQ. Connect the real grader before promising programming completion.                                                                                                   |

Evidence: [API-033 controller](https://github.com/Ditmar/api-leetcode/blob/caf9609/src/tests/infraestructure/controller/TestController.ts),
[submission use case](https://github.com/Ditmar/api-leetcode/blob/caf9609/src/tests/application/submit-test/SubmitTestUseCase.ts),
[API-015 question DTO](https://github.com/Ditmar/api-leetcode/blob/4949adb/src/tests/application/dtos/public-question.dto.ts).

Completion requires real API tests for start → edit → save → refresh → submit →
result, including multiple choice, programming, zero answers and expiry. Keep
#401 open until these pass. Company options currently come from loaded pages;
there is no exhaustive company metadata endpoint. Pagination still follows the
current API data/pagination shape; migrate its parser with ADR-003 when needed.
