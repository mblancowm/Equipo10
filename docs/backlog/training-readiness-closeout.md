# Close training readiness gaps

- **Status:** In progress; repository checks and artifacts are complete, manual/human/remote checks remain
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

## Still requires a person or GitHub

- Review and approve the project workflow skill and delivery plan.
- Run keyboard, narrow-screen, and live browser checks; record tester, setup, result, and evidence in the validation matrix.
- Ask a team member who did not implement the flow to repeat the clean-clone handoff.
- Confirm the GitHub Actions run on the PR after it is opened.
- Obtain HR/security decisions on SSO, reviewer identity, access, retention, consent, and cross-department sharing before any real data is considered.
- Historical AI planning/review evidence from weeks 1–2 cannot be recreated; follow the new workflow for future work.

## Next actions by owner

| Owner | Next action | Evidence to record |
|---|---|---|
| Frontend/QA teammate | Complete keyboard, browser recovery, and narrow/wide viewport checks. | Browser/version, viewport, steps, observed result, and any defect in `docs/qa/validation-matrix.md`. |
| Teammate who did not implement the app | Follow `docs/delivery/handoff.md` independently. | Whether setup, small task, and verification explanation succeeded; questions and follow-up owner. |
| Repository maintainer | Review this branch, merge it, and inspect the GitHub Actions run. | PR review, CI link/result, and any corrective commit. |
| HR/security policy owner | Decide identity, access, reviewer attribution, retention, consent, and cross-department sharing before real data. | Approved policy decisions and owners; keep the app synthetic-only until then. |
