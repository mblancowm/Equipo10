# Acceptance Validation Matrix

- **Snapshot:** 2026-12-11
- **Application base commit:** 30a03e6
- **Closeout branch:** `nv/candidate-pipeline-readiness`
- **Backlog:** `docs/backlog/training-readiness-closeout.md`
- **Data:** Fabricated records only.

## Automated run record

Commands were run on the application source in this checkout and again from a clean local clone of main commit 30a03e6. The initial test attempt in the working checkout could not resolve happy-dom because workspace dependencies had not been installed; after installing from the committed lockfile, the checks passed.

| Command | Result | Evidence |
|---|---|---|
| bun install --no-save --frozen-lockfile | Pass in clean clone | Installed 111 packages from the committed lockfile. |
| bun run --filter @equipo10/api db:setup | Pass in clean clone | Applied migrations and loaded 16 profiles, 16 applications, and 4 reviews into the clone's ignored local database. |
| DATABASE_PATH=/private/tmp/equipo10-gap-validation-20261211.sqlite bun run --filter @equipo10/api db:setup (run twice) | Pass | Both runs completed; queried counts remained 16 profiles, 16 applications, and 4 reviews. |
| bun run typecheck | Pass on closeout branch and in clean clone | API, contracts, and web workspaces completed. |
| bun run test | Pass in working checkout and clean clone | Clean clone on main commit 30a03e6: 6 tests, 0 failures, 51 expectations. Current branch after added missing-profile, repeated-setup, and cross-candidate assertions: 6 tests, 0 failures, 55 expectations. |
| bun run --filter @equipo10/web build | Pass on closeout branch and in clean clone | Vite client and server builds completed. |

## Product acceptance criteria

| ID | Acceptance criterion | Automated evidence | Result | Remaining check |
|---|---|---|---|---|
| AC-1 | Linking a source profile creates a separate application at Added to role with an initial history event and null outcome; the source profile stays unchanged. | API test creates an application and compares source fields. Frontend test creates an application through the UI and checks the count. | Pass in automated tests | Manual walkthrough still needed. |
| AC-2 | Stage changes append history; outcome changes remain separate; values follow the shared enums. | API test checks stage-history sequence and outcome. UI test changes stage and verifies the persisted history. Invalid stage request is rejected. | Pass for covered cases | Manually check the outcome control and visible history after refresh. |
| AC-3 | Applications across roles/departments remain separate and prior applications remain unchanged. | API test creates an approved future application in Operations and checks the earlier history. | Pass in automated test | Manual walkthrough still needed. |
| AC-4 | Only a qualifying application can receive one Pending reuse review with no reviewer or review timestamp. | API test rejects an ineligible request, creates Pending review, checks null reviewer/time, rejects a duplicate request, and rejects a review request under the wrong candidate. | Pass in automated tests | Manual walkthrough still needed. |
| AC-5 | HR records Approved or Not approved; only Approved enables a separate future application. | API test checks Approved and prevents creating a future application before approval; the UI test records a training reviewer decision. | Partial: workflow behavior passes; reviewer identity is caller-supplied, not authenticated. | SSO/authenticated reviewer attribution is a production policy and implementation gap. |
| AC-6 | Applications and reviews preserve candidate relationships; duplicate reviews and invalid enum/status combinations are rejected. | API tests check missing-profile rejection, wrong-candidate review rejection, duplicate review rejection, and invalid stage rejection. Shared Zod contracts enforce reviewer/status combinations. | Partial: tested scenarios pass; not every database constraint has a direct negative test. | Add direct tests for malformed review combinations and relevant SQLite constraints if this contract is expanded. |
| AC-7 | Do not score, rank, match, recommend, or make hiring decisions automatically. | Repository guidance, API contract, model, and UI state human review as an explicit HR action. No AI decision feature is present. | In scope / documented | Keep this boundary in human review. |

## Manual and human checks

| Check | Status | Owner / next action and evidence to record |
|---|---|---|
| Role pipeline search/filter, stage and outcome controls, history after refresh and API restart | Pending manual check | Frontend/QA teammate: record browser, synthetic start state, steps, observed result, and evidence. |
| Source profile read-only behavior and new application creation | Automated coverage; manual check pending | Frontend/QA teammate: confirm source values and prior applications remain unchanged in the browser. |
| Reuse review eligibility, decision, and future application flow | Automated coverage; manual check pending | Frontend/QA teammate: confirm eligibility explanation, training-only reviewer entry, and preserved old history. |
| API failure and recovery with no false success | Automated UI test passes; manual check pending | Frontend/QA teammate: observe the message and recovery action in a browser. |
| Keyboard navigation and narrow/wide layouts | Pending | Frontend/QA teammate: record browser/device viewport, keyboard path, result, and any defects. |
| Clean-clone startup by a person who did not implement the app | Clean local clone/setup/checks passed by the implementer; independent handoff pending | Teammate: follow `docs/delivery/handoff.md` without oral help and record setup/task/verification results. |
| GitHub Actions workflow | Added; remote run pending | Repository maintainer: record the PR check URL and result after GitHub runs it. |
| Demo timing, confusing steps, defects, and next steps | Pending | Presenter/observer: complete the observation section in `docs/delivery/demo.md`. |

## Known limits

- The browser UI was not manually inspected. Do not treat the successful build or happy-dom tests as a visual/accessibility review.
- No teammate independently performed the clean-clone handoff.
- Company SSO and authenticated reviewer identity are not implemented. The project remains training-only and must use fabricated records.
- CI is newly configured; no remote Actions result exists yet.
