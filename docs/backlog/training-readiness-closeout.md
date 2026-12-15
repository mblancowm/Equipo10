# Close training readiness gaps

- **Status:** Two consecutive full post-merge audits (cycles 2 and 3) and a further latest-main revalidation (cycle 4) completed without a new reproducible defect. Cycle 4 started from PR #20 merge `9346b53`. Independent teammate handoff, platform screen-reader, demo, and HR/security policy checks remain documented follow-up work.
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
- Completed a post-PR #18 synthetic end-to-end audit, including API failure/recovery, a separate future-role application, repeatable SQLite setup, and read-only relationship/integrity checks. Cycle 2 found no new reproducible code defect; the current evidence is in `docs/qa/validation-matrix.md`.
- Completed a second consecutive post-merge synthetic audit from PR #19 main (`8fd0501`), including compact and wide layouts, source-profile linking, human-review flow, API restart/retry, reload persistence, and read-only SQLite integrity checks. Cycle 3 found no new reproducible code defect; evidence is in `docs/qa/validation-matrix.md`.
- Fetched the next latest main (`9346b53`, PR #20) and completed cycle 4 on an isolated branch and database. Repeated setup, source-profile linking, stage confirmation, review approval, separate future application, API failure/recovery, reload, responsive/keyboard evidence, and SQLite integrity checks found no new reproducible defect. See `docs/qa/validation-matrix.md` and `docs/product/screen-flow.md`.

## Still requires a person or GitHub

- Review and approve the project workflow skill and delivery plan.
- Ask a team member who did not implement the flow to repeat the clean-clone handoff.
- Complete a platform screen-reader pass and record the technology and results.
- Complete the demo observation log in `docs/delivery/demo.md`.
- PR #20 is merged as `9346b53`. Cycles 2 and 3 passed local tests, typecheck, web build, repeatable database checks, and visible synthetic walkthroughs without new reproducible defects; cycle 4 repeated those checks from this newer main baseline and also found no new reproducible defect. The recursive code-audit closure criterion is met. Independent human and policy checks listed below remain.
- Obtain HR/security decisions on SSO, reviewer identity, access, retention, consent, and cross-department sharing before any real data is considered.
- Historical AI planning/review evidence from weeks 1–2 cannot be recreated; follow the new workflow for future work.

## Next actions by owner

| Owner | Next action | Evidence to record |
|---|---|---|
| Frontend/QA teammate | Independently repeat the browser flow and test with a platform screen reader. | Browser/version, viewport, assistive technology, steps, observed result, and any defect in `docs/qa/validation-matrix.md`. |
| Teammate who did not implement the app | Follow `docs/delivery/handoff.md` independently. | Whether setup, small task, and verification explanation succeeded; questions and follow-up owner. |
| Repository review | For the next coherent evidence or defect-fix change, independently inspect the final diff and merge only after required checks pass and GitHub permits normal merge. | Review result, required check result, and merge commit in the validation matrix. |
| HR/security policy owner | Decide identity, access, reviewer attribution, retention, consent, and cross-department sharing before real data. | Approved policy decisions and owners; keep the app synthetic-only until then. |
