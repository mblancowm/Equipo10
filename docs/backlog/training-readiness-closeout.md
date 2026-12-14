# Close training readiness gaps

- **Status:** In progress; PR #17 is merged. Cycle 6 fixes a legacy-database migration failure and stale-dialog focus loss; local checks, browser walkthrough, and independent review pass, with PR checks pending. Teammate handoff, screen-reader, demo, and policy checks remain.
- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md`

## Scope

Close repository-level evidence and handoff gaps after the first API/frontend integration. Keep the local training MVP synthetic-data-only and do not expand product scope.

## Acceptance

- Automated typecheck, API/frontend tests, and frontend build run reproducibly in a clean clone.
- Repeated database setup keeps the same synthetic record counts.
- Migrating a database created by the initial schema preserves readable applications with valid stage history.
- Each product acceptance criterion maps to automated coverage and its remaining manual checks.
- The repo contains a demo script, handoff, a project-specific change workflow, and CI checks.
- Actual command results and unresolved human checks are recorded; no check is claimed unless it ran.

## Implemented in this work

- Added repeat-setup and relationship-integrity assertions to the API integration tests.
- Added a GitHub Actions workflow for locked install, typecheck, tests, and frontend build.
- Added validation matrix, demo script, handoff, and a project-specific workflow skill.
- Verified setup and automated checks from a clean local clone.
- Completed two post-merge browser audits on `origin/main` at `45a79e7f`, including a fresh repeated SQLite setup, end-to-end synthetic review workflow, API restart, keyboard checks, and narrow/wide layout evidence.
- Added negative acceptance coverage for an ineligible Not selected application, a Not approved review, invalid reviewer/status combinations, and SQLite relationship/check constraints.
- Fixed a reproduced stale stage-success message that remained visible after leaving the pipeline view.
- Reproduced and fixed a stage-dialog focus gap when filtering removes the changed application or a responsive layout hides its selector; added regression coverage and updated the acceptance criterion.
- Reproduced a 500 response after migrating an existing application from the initial schema because the added history default was empty. Added a forward-only backfill migration and a legacy-schema integration test.
- Reproduced focus falling to the page body when a failed save and failed refresh leave the triggering selector disabled. Focus now falls back to the persistent stage filter, with automated and visible-browser coverage.

## Still requires a person or GitHub

- Review and approve the project workflow skill and delivery plan.
- Ask a team member who did not implement the flow to repeat the clean-clone handoff.
- Complete a platform screen-reader pass and record the technology and results.
- Complete the demo observation log in `docs/delivery/demo.md`.
- PR #17 is merged as `3aca7a7`; its required Quality check and independent review passed. The current migration/focus fix passed independent review; required PR checks and normal merge remain.
- Obtain HR/security decisions on SSO, reviewer identity, access, retention, consent, and cross-department sharing before any real data is considered.
- Historical AI planning/review evidence from weeks 1–2 cannot be recreated; follow the new workflow for future work.

## Next actions by owner

| Owner | Next action | Evidence to record |
|---|---|---|
| Frontend/QA teammate | Independently repeat the browser flow and test with a platform screen reader. | Browser/version, viewport, assistive technology, steps, observed result, and any defect in `docs/qa/validation-matrix.md`. |
| Teammate who did not implement the app | Follow `docs/delivery/handoff.md` independently. | Whether setup, small task, and verification explanation succeeded; questions and follow-up owner. |
| Repository review | Independently inspect the migration and focus fixes, then merge only after required checks pass and GitHub permits normal merge. | Review result, required check result, and merge commit in the validation matrix. |
| HR/security policy owner | Decide identity, access, reviewer attribution, retention, consent, and cross-department sharing before real data. | Approved policy decisions and owners; keep the app synthetic-only until then. |
