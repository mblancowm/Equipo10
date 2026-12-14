# Close training readiness gaps

- **Status:** In progress; PR #16 is merged, repository checks are current, and the stage-dialog focus fix passed independent code review. Teammate handoff, screen-reader, demo, and policy checks remain.
- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md`

## Scope

Close repository-level evidence and handoff gaps after the first API/frontend integration. Keep the local training MVP synthetic-data-only and do not expand product scope.

## Acceptance

- Automated typecheck, API/frontend tests, and frontend build run reproducibly in a clean clone.
- Repeated database setup keeps the same synthetic record counts.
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

## Still requires a person or GitHub

- Review and approve the project workflow skill and delivery plan.
- Ask a team member who did not implement the flow to repeat the clean-clone handoff.
- Complete a platform screen-reader pass and record the technology and results.
- Complete the demo observation log in `docs/delivery/demo.md`.
- PR #16 is merged as `9f8e75f`; its final required Quality check passed on `0e609d9` after upgrading `actions/checkout` to `@v7`. The stage-focus fix passed independent review; its required PR checks and merge remain pending.
- Obtain HR/security decisions on SSO, reviewer identity, access, retention, consent, and cross-department sharing before any real data is considered.
- Historical AI planning/review evidence from weeks 1–2 cannot be recreated; follow the new workflow for future work.

## Next actions by owner

| Owner | Next action | Evidence to record |
|---|---|---|
| Frontend/QA teammate | Independently repeat the browser flow and test with a platform screen reader. | Browser/version, viewport, assistive technology, steps, observed result, and any defect in `docs/qa/validation-matrix.md`. |
| Teammate who did not implement the app | Follow `docs/delivery/handoff.md` independently. | Whether setup, small task, and verification explanation succeeded; questions and follow-up owner. |
| Repository maintainer | Review this evidence/test update and use normal GitHub review and merge controls. | PR review status, latest required checks, and merge status. |
| HR/security policy owner | Decide identity, access, reviewer attribution, retention, consent, and cross-department sharing before real data. | Approved policy decisions and owners; keep the app synthetic-only until then. |
