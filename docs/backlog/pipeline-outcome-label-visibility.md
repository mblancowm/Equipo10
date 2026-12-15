# Pipeline outcome label visibility

- **Status:** Complete
- **Backlog item:** Keep full outcome values visible in the desktop pipeline table
- **Acceptance reference:** `docs/qa/acceptance.md#record-stage-and-outcome-separately`
- **Scope:** Make the desktop-table outcome select display its full selected label by adjusting its text size and arrow padding. Do not change the underlying value or API contract.

## Finding

At a 1600 CSS-pixel viewport, the Outcome header cell measured 174 pixels and its select 144 pixels. The selected value `Not selected` appeared clipped in the visible control.

## Acceptance

- `Not selected` and the other outcome values render fully in the desktop table.
- The table still fits within its existing 1600 CSS-pixel container without a horizontal table scrollbar.
- Compact-card layouts and stage/outcome persistence remain unchanged.

## Validation record

- `bun test --isolate apps/api/src/tests apps/web/tests`: pass, 16 tests and 185 expectations. `bun run typecheck`, `bun run --filter @equipo10/web build`, and `git diff --check` passed.
- At 1600 CSS pixels, the pipeline table measured 1235 pixels inside its 1235-pixel container. The `Not selected` value was visible in full with the adjusted select styling; no outcome was changed during the visual check.
- The after screenshot was shown inline but is not archived in Git because the repository has no established screenshot evidence directory.
