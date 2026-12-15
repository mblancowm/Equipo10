# Mobile navigation visibility

- **Status:** Complete
- **Backlog item:** Keep workspace navigation labels visible on mobile
- **Acceptance reference:** `docs/qa/acceptance.md#navigate-between-workspace-sections`
- **Scope:** Reflow the three existing workspace navigation controls at narrow widths. Preserve their labels, semantics, destinations, keyboard support, and active state.

## Finding

At a 375 CSS-pixel viewport, the mobile navigation container measured 345 pixels wide while its three buttons required 459 pixels. The page itself did not overflow, but the “Reuse review” label was clipped until the navigation strip was scrolled horizontally. At a 320 CSS-pixel desktop-emulated viewport, the 320-pixel `html` minimum width also exceeded the 305-pixel layout width left after the vertical scrollbar.

## Acceptance

- All three workspace labels are visible together at 375 and 320 CSS pixels.
- No horizontal page or internal navigation scrolling at 320 and 375 CSS pixels.
- Keyboard focus is visible on each control and all three sections remain reachable.
- Desktop and tablet navigation keep their existing layout.

## Validation record

- `bun test --isolate apps/api/src/tests apps/web/tests`: pass, 16 tests and 185 expectations across the UI and API suites.
- `bun run typecheck`: pass. `bun run --filter @equipo10/web build`: pass after rerunning with write access for Vike's temporary generated config. `git diff --check`: pass.
- Visible browser check at 320 and 375 CSS pixels: all labels visible at once, no navigation or page horizontal scrolling, and keyboard Tab reaches the sections with a visible focus outline. At 621 CSS pixels, the existing horizontal nav fits without internal scrolling.
- Screenshots were shown inline but are not archived in Git because the repository has no established screenshot evidence directory.
