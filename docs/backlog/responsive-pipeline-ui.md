# Improve responsive pipeline and profile actions

- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#link-an-existing-source-profile`

## Scope

Keep application details and actions readable when a full-width table does not fit. Identify fabricated records by candidate ID only. Keep review eligibility, source-read-only status, synthetic-data status, and local-training/SSO status discoverable at every supported width.

## Acceptance

- Role applications switch to a card layout when the viewport cannot comfortably show the full table.
- Source profiles switch to cards through a 1480px viewport so the persistent sidebar cannot leave table actions clipped or hidden behind an inner horizontal scroll. If an action in either layout has keyboard focus during a resize, keep that layout available, reveal a focused table control inside its scroll area, and suppress the duplicate until focus leaves it.
- The model, API, UI, and search use the fabricated candidate ID and do not store or expose candidate names.
- Each card exposes the candidate reference, role and department, current stage, stage history, outcome, future-role review state, unscored skills, and last-updated time.
- Expanding stage history does not create an excessively tall table row or card.
- A profile that requires an approved review shows a concise status instead of a disabled primary action button.
- Synthetic-data, local-training, SSO-not-connected, source-read-only, and human-review eligibility guidance remains available without collapsing at narrow widths.
- Light and dark system themes retain readable text, controls, badges, and visible keyboard focus.
- Source profiles remain read-only and all validation uses fabricated data.

## Progress record — 2026-12-15

- [x] Keep a keyboard-focused source-profile table action visible after resizing to a narrower viewport. `nv/profile-focus-reveal` calls `scrollIntoView({ block: 'nearest', inline: 'nearest' })` for the focused table control. The regression test confirms focus is preserved and the scroll request is made.
- [x] Confirm in the visible browser at 1600→375 CSS px: the focused `Link to role` action moved into view at x=244–348, the source table remained available, the duplicate cards stayed hidden, and the page did not overflow horizontally. Resizing back to 1600 CSS px kept the focused action visible.
- [ ] Compare light and dark system themes at the same viewport; only the dark system theme was available in this browser pass.
- [ ] Validate with a platform screen reader and repeat the resize check with focus in the compact-card layout.
- **Evidence:** Automated results and browser limits are recorded in `docs/qa/validation-matrix.md`. Screenshots were shown inline and are not archived in the repository. All records used were fabricated; no source or pipeline data was changed.
