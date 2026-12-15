# Requirements and Plan

## Objective

Deliver a local training MVP for HR to track hiring progress per role and record explicit human review for finalists who may be considered for future roles.

## Working MVP scope

1. Read existing source-owned candidate profiles.
2. Link a profile to a role and department as a new role application.
3. Record current stage, timestamped stage history, and outcome per application.
4. Track everyone who reaches Final interview. Make a future-role review available only after Screening passed, Final interview, and Not selected.
5. Record HR's Pending, Approved, or Not approved review with reviewer and time.
6. For an Approved review, create a separate application for a future role, including one in another department.

The working stages are Added to role, Initial screening, Screening passed, Interview, Final interview, and Decision. Outcomes are Selected, Not selected, Withdrawn, or null. Skills are optional and unscored.

## Boundaries

- HR/recruiting is the intended persona; SSO is not implemented.
- No admin console, hiring-manager access, or manual profile creation/editing.
- Do not synchronize with the upstream system or use real candidate data in this training increment.
- Do not score, rank, match, recommend, or automate candidate selection.
- Production retention, consent, access controls, cross-department sharing, and deployment remain open for HR policy review.

## Current technical point

The local implementation contains SQLite and Drizzle persistence, a synthetic fixture, candidate pipeline API operations, and a connected frontend for the three working HR screens. The API's reviewer ID is supplied by the caller and is not authenticated.

## Next implementation sequence

1. Use `docs/qa/validation-matrix.md` as the live evidence ledger. Cycles 2 and 3 passed the API/UI tests (12 tests, 165 expectations), typecheck, web build, and SQLite integrity checks; cycle 3 began from `origin/main` at `8fd0501`.
2. Cycle 3 also checked the compact-card layout at 390×844, the wide table, keyboard navigation, API failure/recovery, and the synthetic end-to-end flow. Platform screen-reader validation remains pending.
3. Have a teammate who did not implement the app follow `docs/delivery/handoff.md` without oral help, then record the outcome and demo observations in `docs/delivery/demo.md`.
4. PR #19 is merged as `8fd0501`; its required Quality check passed before merge. Cycles 2 and 3 are consecutive full audits from updated `origin/main` commits with no new reproducible defect; the recursive code-audit closure criterion is met. Continue to record any later teammate handoff, screen-reader, demo, or policy result in the validation matrix.
5. Before any real-data integration, resolve the HR and security decisions in the boundaries above, including authenticated reviewer attribution. Historical planning/review activity from earlier training weeks cannot be recreated; apply `skills/candidate-pipeline-workflow.md` to future work.
