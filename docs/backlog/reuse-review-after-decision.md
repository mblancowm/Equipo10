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
