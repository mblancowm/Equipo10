# Improve responsive pipeline and profile actions

- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#link-an-existing-source-profile`

## Scope

Keep application details and actions readable when a full-width table does not fit. Identify fabricated records by candidate ID only. Keep review eligibility, source-read-only status, synthetic-data status, and local-training/SSO status discoverable at every supported width.

## Acceptance

- Role applications switch to a card layout when the viewport cannot comfortably show the full table.
- Source profiles switch to cards through a 1480px viewport so the persistent sidebar cannot leave table actions clipped or hidden behind an inner horizontal scroll. If an action in either layout has keyboard focus during a resize, keep that layout available and suppress the duplicate until focus leaves it.
- The model, API, UI, and search use the fabricated candidate ID and do not store or expose candidate names.
- Each card exposes the candidate reference, role and department, current stage, stage history, outcome, future-role review state, unscored skills, and last-updated time.
- Expanding stage history does not create an excessively tall table row or card.
- A profile that requires an approved review shows a concise status instead of a disabled primary action button.
- Synthetic-data, local-training, SSO-not-connected, source-read-only, and human-review eligibility guidance remains available without collapsing at narrow widths.
- Light and dark system themes retain readable text, controls, badges, and visible keyboard focus.
- Source profiles remain read-only and all validation uses fabricated data.
