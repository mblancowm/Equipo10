# Follow or override the system appearance

- **Backlog item:** This document
- **Acceptance reference:** docs/qa/acceptance.md#choose-an-appearance

## Scope

Follow the operating system's preferred color scheme by default. Provide an accessible control to switch the local training app between light and dark appearance, persist an explicit choice, and let the person return to the system preference.

## Acceptance

- The first visit follows prefers-color-scheme.
- The theme control exposes its current pressed state to assistive technology and can be operated by keyboard.
- Switching appearance updates the page, native controls, and color-scheme dependent browser UI.
- A manual choice survives reload.
- “Use system” clears the manual override; subsequent operating-system appearance changes update the app.
- Both appearances preserve readable contrast, visible focus, and the existing HR workflow guidance.
- The feature changes presentation only; it does not change API, SQLite, candidate data, or hiring workflow behavior.
- Validation uses fabricated records only.

## Progress

- [x] Use the system appearance when no saved choice exists.
- [x] Add a keyboard-accessible light/dark toggle and a reset to system preference.
- [x] Persist explicit appearance choice in browser local storage.
- [x] Verify system default, both manual overrides, reset, reload persistence, and responsive layout in the visible browser.
- [x] Record automated checks, inline screenshot evidence, and independent review in docs/qa/validation-matrix.md.

## Verification notes

- The first render keeps the theme control disabled and neutral until the system preference and any saved override have been read. A saved override is applied to the document before the resolved toggle is rendered.
- The visible walkthrough used fabricated records only. Captures were displayed inline; they are not archived in the repository.
- Independent read-only review found no remaining blocker after the initial-render correction. A platform screen reader was not available for this pass.
