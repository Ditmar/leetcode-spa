# SPA-026 company tests

Part of #401. The first slice adds a real API-backed catalog at `/tests`, a detail
page at `/tests/:id`, search/company/difficulty filtering, pagination, cancellation and
explicit empty/error/retry states. User text is rendered as React/Astro text.
Missing tests return 404; infrastructure errors return 503, not a fake 404.

`testsService` validates filters and response shapes, using UUID strings and the
current API's `{data,pagination}` response. No mock response is substituted for
an unavailable API. A later ADR-003 pagination migration must update this parser
and its contract tests together.

The browser BFF allows only the two read-only test routes in this slice. Do not
add a wildcard to expose the entire tests module. API-033's authenticated session,
answer and result endpoints must receive individual allow-list entries when the
runner is integrated.

`createSessionClock` uses the server's remaining seconds and a monotonic clock,
subtracting the request round trip conservatively. It deliberately never derives
time remaining from the user's wall clock. Resynchronize from API-033 on refresh,
focus and reconnection; the API still makes the final expiry decision.

Company options are learned from successfully loaded test pages and retained
when filters or pagination change. Only real UUIDs are used; the API's empty
"Unknown" company is not selectable. The current backend has no company metadata
route, so the UI labels this scope explicitly instead of claiming the options
are an exhaustive company directory. Coordinate a metadata route for that.

## Recovery and serialized autosave core

`testSessionsService` validates the exact current API-033 #144 session and save
acknowledgements. It restores server remaining time and never calls start after
any resume failure, including 404: the current backend does not distinguish a
missing route from no active session with a machine-readable error code.

`AutosaveQueue` coalesces edits by question, serializes writes, retains changes
made while a request is in flight, and keeps failed work for explicit retry.
Acknowledged chunks are not resent when a later chunk fails. Batches are capped
at 100 answers and 256 KiB of UTF-8 JSON, below the BFF body limit; the transport
also checks its complete request size and session/count acknowledgement. Neither
caller nor transport mutation can change queued snapshots.

These modules are not mounted in the UI yet, and no session/mutation BFF routes
are exposed by this slice. API-033 currently uses `selectedOption: string`, while
API-015 #158 uses `selectedOptions: string[]`. The current transport rejects the
incompatible array field explicitly rather than dropping multiple selections.
Unify both backend contracts before wiring the runner and updating the adapter.

API-033 #144's writable-session transaction also rejects writes after expiry,
and submit requires at least one answer. Resolve automatic expiry finalization
and zero-answer scoring with API-014/033 before enabling the timed UI: a frontend
timer cannot guarantee delivery before a server deadline or invent an answer.

## Dependencies before completion

`useTestLeaveGuard` is ready for the runner: enable it while a session is active
or answers remain pending, and disable it only after the server confirms final
submission. It requests the browser's refresh/close warning, confirms ordinary
link departures, and returns `requestLeave` for explicit router navigation.
Question anchors, downloads and new-tab/modifier clicks are not departures.
Listeners are removed on completion/unmount. It never attempts asynchronous
saving during unload. Browser unload prompts are best effort (mobile process
termination may provide no event); autosave and server recovery remain required.
History/router transitions without document unload must use `requestLeave` in
the integrated runner. The hook is not yet mounted on a live exam.

`TestChoiceQuestion` provides controlled single/multiple answer selection with
native radio/checkbox keyboard behavior, labelled question groups, restored
selections and a disabled state for submission/expiry. Labels render as text.
It emits option IDs as an array to its caller, without guessing how the pending
backend contracts will represent those answers. It is not yet mounted in the
runner or connected to autosave.

- SPA-019: integrate its actual accessible code editor; do not create a competing
  editor in this ticket.
- API-033 (PR api-leetcode#144): confirm its merged contracts before wiring
  session recovery/autosave, MCQ single/multiple selection, submission
  and results. Its current answers use `selectedOption` as a string; multiple
  choice grading is also changing in API-015. Coordinate that representation.
- Add start/resume flow, server-synchronized runner,
  navigation guard, submit confirmation, automatic expiry submission and result
  breakdown, with integration tests against the real backend.
- Starting a new session must never be a fallback for a failed resume request.
  Do not start tests automatically during mount or expose a start button before
  the complete flow exists.

This is a draft foundation. The ticket remains open until a user can complete a
test end to end, refresh without losing answers and finish at server expiry.
