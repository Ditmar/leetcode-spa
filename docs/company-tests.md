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

## Dependencies before completion

- SPA-019: integrate its actual accessible code editor; do not create a competing
  editor in this ticket.
- API-033 (PR api-leetcode#144): confirm its merged contracts before implementing
  session resume, serialized autosave, MCQ single/multiple selection, submission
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
