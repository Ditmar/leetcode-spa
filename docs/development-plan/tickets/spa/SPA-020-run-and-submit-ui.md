# SPA-020: Build the Run and Submit buttons and the results panel

| Field      | Value                              |
| ---------- | ---------------------------------- |
| Repo       | leetcode-spa                       |
| Type       | Feature                            |
| Priority   | P1                                 |
| Size       | L                                  |
| Phase      | 3 - Core product                   |
| Depends on | SPA-019, SPA-021, API-031, API-043 |

## Problem

`submissionsService` has `run`, `submit`, polling and validation. But there is no UI that uses it.

## Tasks

- [x] Add "Run" (visible examples) and "Submit" (all tests) buttons. Disable them while running.
- [x] Show a results panel with: status badge (Accepted, Wrong Answer, Time Limit Exceeded, Runtime Error, Compile Error), runtime, memory.
- [x] Show test case tabs with input, expected output, actual output, passed or failed. For hidden tests show only passed or failed.
- [x] Show `stderr` and compile errors in a code block.
- [x] Show `pending` and `running` as distinct progress states, elapsed time, and a Cancel button while the service polls.
- [x] If the user is not logged in, open the auth modal and continue after login.
- [x] Handle `429` (too many requests) with a friendly message.
- [x] Announce progress and results with `aria-live` for screen readers.
- [ ] Update the problem status icon after a successful submit. The workspace exposes `onAccepted(problemId)`, but the problem-list owner has not connected the callback yet.

## Acceptance criteria

- A user can write code, run it, see the output, and submit it.
- Errors and timeouts show a clear message and the buttons work again.
- Cancel stops the polling.

## Update after decision X-004 (Piston + RabbitMQ)

Jobs go through a queue, so show "In queue" (`pending`) and "Running" (`running`) as two different states, with the elapsed time. Handle the new status `system_error` with a message like "We could not run your code. Try again." and a retry button. `MAX_POLL_ATTEMPTS` (20 x 1.5 s) may be too short when the queue is busy: make it a setting and show a clear message when the time is over (the submission may still finish).

The existing polling loop reports `pending` and `running` through an optional progress callback; the workspace displays these states without duplicating polling. The status-icon update remains the responsibility of the problem-list owner through `onAccepted` and is not included in this PR.
