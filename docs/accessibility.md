# Accessibility guidelines

Use these rules when building or changing a page or shared component. The target is WCAG 2.2 AA, with keyboard and screen-reader support treated as part of the feature rather than a later polish step.

## Page structure and navigation

- Set the document language and a meaningful page title.
- Use one main landmark per page, with a descriptive heading hierarchy.
- Keep a visible-on-focus “Skip to main content” link before the site navigation and give its target `id="main-content"` and `tabindex="-1"`.
- Use links for navigation and buttons for actions. Icon-only controls need an accessible name that describes the action.
- Preserve a logical DOM and focus order. Do not use positive `tabindex` values.
- Every keyboard-operable control needs a clearly visible `:focus-visible` indicator in both themes. Do not remove the browser outline without replacing it.

## Forms and dialogs

- Give every input a programmatic label. Mark required fields in both the interface and the accessible name/state.
- Associate help and validation text with its field using `aria-describedby`; set `aria-invalid="true"` when invalid.
- On failed submit, move focus to the first invalid field and expose a concise error summary or live alert.
- Dialogs need an accessible name and description, must contain focus while open, close with Escape when appropriate, and return focus to the trigger.
- Use native controls where possible. Custom widgets must implement the expected keyboard interaction pattern.

## Dynamic results and timers

- Announce important asynchronous state changes with a persistent `role="status"` / `aria-live="polite"` region. Reserve assertive alerts for urgent errors.
- Keep live regions concise; do not announce every timer tick. Provide the current remaining time in an accessible status at an appropriate interval and allow users to understand or control time limits where the product permits.
- Do not communicate pass/fail, difficulty, or status with color alone; include text or an accessible label.
- For code editors, ensure keyboard access to editing, language selection, tabs, run/submit controls and output. Document editor-specific shortcuts and provide a non-color-only focus treatment.

## Color and visual presentation

- Verify text contrast at least 4.5:1 for normal text and 3:1 for large text. Interactive boundaries, state indicators, and focus indicators should meet 3:1 against adjacent colors.
- Check both light and dark themes, including hover, focus, disabled, selected, error and success states.
- Preserve readability at 200% zoom and reflow at narrow viewport widths. Do not rely on placeholder text as the only label.
- Respect reduced-motion preferences for non-essential animation.

## Verification checklist

For each route and important state:

1. Run the axe accessibility scan and fix all serious and critical findings. Review moderate findings rather than suppressing them blindly.
2. Complete the main user flow using only Tab, Shift+Tab, Enter, Space, and Escape where applicable. Confirm focus order, visibility, dialog behavior, and that no keyboard trap occurs.
3. Check labels, accessible names, headings, landmarks, error associations, and live announcements with a screen reader.
4. Repeat contrast and focus checks in both themes and at mobile and desktop widths.
5. Record known exceptions with the affected route, reason, and a follow-up issue. Never disable a rule globally to hide a real defect.

When the Playwright E2E project is available, run axe on each route and key interactive state in that suite. Automated scans complement manual keyboard and screen-reader checks; they do not replace them.
