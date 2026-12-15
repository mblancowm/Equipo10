# Define reuse-review behavior after an application changes

- **Status:** Needs an HR/product decision
- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#record-hrs-review-decision`

## Observed behavior

Prior manual QA with fabricated records showed an Approved review remaining on an application after later stage-history events and an outcome change made that application no longer eligible. The review row remains Approved while the application is no longer eligible. This was modified QA state, not the clean seed or production data.

The API recalculates review eligibility from the application's current stage history and outcome. The review UI hides future-role creation when an Approved review is no longer eligible. The source-profile screen and `POST /role-applications` gate creation based on currently eligible prior applications; when no prior application is currently eligible, the API can allow a new application without a currently eligible Approved review.

## Decision needed

Define what should happen when HR edits a triggering application after a review has been approved:

- Should the approval become invalid when the application no longer meets current eligibility?
- Should the triggering application become read-only after approval?
- Should the approval remain valid based on the facts at the time of review?
- What should gate creation of a future application if the triggering application becomes ineligible?

Until HR/product decides, keep the current working behavior documented and do not infer a policy from the synthetic fixture. Keep using fabricated data only.

## QA database check — 2026-12-14

Read-only inspection found the exact modified state in `/private/tmp/equipo10-manual-qa-20261214.sqlite`: `application-sample-001` is at Final interview with outcome Selected, an Approved review by `hr-synthetic-qa-01`, and 10 history events. The eight other available isolated QA databases, including fresh/repeated seeds, contain the clean fixture state: Interview, null outcome, no review, and 4 history events. This identifies the Approved/Selected row as modified synthetic QA state, not seed data. No record was changed.

The Reuse review screen marks this review no longer eligible and hides creation from that review. The Source profiles screen and `POST /role-applications` can still allow a new application when the candidate has no currently eligible prior applications. This is current working behavior, not a settled product rule. HR/product still needs to decide whether a previously Approved review remains usable after the triggering application is edited, whether that application should become read-only, and what should gate a future application.

## Cycle 3 read-only recheck — 2026-12-14

The isolated walkthrough database still had the clean seed state for `application-sample-001`: Interview, null outcome, no review, and four history events. A separate earlier manual-QA database still had the modified synthetic state: Final interview, Selected, an Approved review by `hr-synthetic-qa-01`, and 10 history events. Both were inspected read-only; neither record was changed. This confirms the mismatch is QA residue, not a seed or migration defect. The HR/product decision above remains open.

## Cycle 4 read-only recheck — 2026-12-14

The same earlier manual-QA database still contains the modified synthetic `application-sample-001`: Final interview, Selected, an Approved review by `hr-synthetic-qa-01`, and 10 history events. Its SQLite integrity check returned `ok`; the row was left unchanged. Cycle 4's separate freshly seeded walkthrough database kept the normal fixture isolated from this QA residue. The state is not seed data, and the HR/product decision above remains open.
