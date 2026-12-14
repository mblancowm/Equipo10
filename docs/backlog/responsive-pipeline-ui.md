# Improve responsive pipeline and profile actions

- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#link-an-existing-source-profile`

## Scope

Keep application details and actions readable when a full-width table does not fit. Make review-gated profile rows clearly communicate that linking is unavailable until the required HR review is approved.

## Acceptance

- Role applications switch to a card layout when the viewport cannot comfortably show the full table.
- Each card exposes the candidate reference, role and department, current stage, stage history, outcome, future-role review state, unscored skills, and last-updated time.
- Expanding stage history does not create an excessively tall table row or card.
- A profile that requires an approved review shows a concise status instead of a disabled primary action button.
- Source profiles remain read-only and all validation uses fabricated data.
