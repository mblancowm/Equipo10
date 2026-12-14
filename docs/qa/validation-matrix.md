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

## Current branch verification — 2026-12-14

- **Branch:** `nv/stage-change-confirmation`, based on `origin/main` at `f4dcfb3`.
- **Automated checks:** `bun test --isolate apps/api/src/tests apps/web/tests` passed with 8 tests and 124 assertions; `bun run typecheck` passed for API, contracts, and web; `bun run --filter @equipo10/web build` passed; `git diff --check` passed. The build needed a permitted rerun because the sandbox blocked Vike's transient config file on the first attempt.
- **Independent code review:** A separate read-only agent reviewed the diff, found a focus-loss case on failed refresh, and rechecked the fix. No concrete blockers remain; platform screen-reader validation is still pending.
- **Database setup:** `DATABASE_PATH=/private/tmp/candidate-pipeline-goal-cycle1-20261214.sqlite bun run --filter @equipo10/api db:setup` was run twice before UI work. Both runs reported 16 profiles, 16 applications, and 4 reviews. The isolated browser walkthrough added two synthetic applications; the final SQLite query showed 16 profiles, 18 applications, and 4 reviews. `application-sample-016` persisted at Interview with outcome Selected and exactly 4 history entries, including one retry entry.
- **Browser:** Visible in-app browser at `http://localhost:5174/`, using the worktree frontend and isolated SQLite database. A temporary API port/origin override was used to avoid existing local services and was reverted before the final diff. A 390×844 viewport override rendered at 278×603 CSS pixels in the browser; measured document width matched the viewport, with no horizontal overflow. No browser console errors were recorded before the intentional offline test.
- **Screenshots:** Desktop pipeline, mobile confirmation dialog, and recovered history were captured inline during the walkthrough. They were not archived in the repository.

### Manual walkthrough record

- Table and compact-card stage selectors opened the same accessible dialog with the synthetic ID, role, department, current stage, and proposed stage. Initial focus landed on Cancel; Tab and Shift+Tab stayed within the dialog; Escape and Cancel closed it without changing the stage or history; focus returned to the selector.
- Confirming from both layouts persisted the stage and one timestamped event. Reload retained the values. Updating outcome separately did not change stage history.
- **API failure and focus recovery:** The automated test holds a PATCH and a Refresh request pending to check focus on the dialog; it then fails both requests and confirms focus returns to Refresh saved data. In the visible browser on a fresh isolated SQLite database, stopping the API kept `application-sample-016` at Added to role with its original history and moved focus to Refresh saved data. After restarting the API, Refresh loaded saved data and focused Retry save; retry changed the stage to Initial screening, the history count became two, and focus returned to the stage selector when the dialog closed.
- Search returned the empty-state guidance for a non-matching query and found a matching synthetic application. Role filtering narrowed the list.
- Linking `candidate-sample-015` created a separate application at Added to role with no outcome; its synthetic source channel and unscored skill fields remained unchanged. An already Approved synthetic review created a separate API Developer application while preserving the triggering application history.
- The browser accessibility tree exposed the dialog and labels; a platform screen reader was not tested.

## Product acceptance criteria

| ID | Acceptance criterion | Automated evidence | Result | Remaining check |
|---|---|---|---|---|
| AC-1 | Linking a source profile creates a separate application at Added to role with an initial history event and null outcome; the source profile stays unchanged. | API test creates an application and compares source fields. Frontend test creates an application through the UI and checks the count. Manual walkthrough linked a synthetic source profile and confirmed the separate application and unchanged source fields. | Pass in automated tests and manual walkthrough | Independent teammate walkthrough remains useful. |
| AC-2 | Stage changes append history; outcome changes remain separate; values follow the shared enums. | API test checks stage-history sequence and outcome. UI tests cover confirm, cancel, and retry; manual walkthrough confirmed table/card behavior and saved history after reload. Invalid stage request is rejected. | Pass in automated tests and manual walkthrough | Platform screen-reader validation remains pending. |
| AC-3 | Applications across roles/departments remain separate and prior applications remain unchanged. | API test creates an approved future application in Operations and checks the earlier history. Manual walkthrough created a separate API Developer application from an Approved synthetic review. | Pass in automated tests and manual walkthrough | Independent teammate walkthrough remains useful. |
| AC-4 | Only a qualifying application can receive one Pending reuse review with no reviewer or review timestamp. | API test rejects an ineligible request, creates Pending review, checks null reviewer/time, rejects a duplicate request, and rejects a review request under the wrong candidate. | Pass in automated tests | Manual walkthrough still needed. |
| AC-5 | HR records Approved or Not approved; only Approved enables a separate future application. | API test checks Approved and prevents creating a future application before approval; the UI test records a training reviewer decision. | Partial: workflow behavior passes; reviewer identity is caller-supplied, not authenticated. | SSO/authenticated reviewer attribution is a production policy and implementation gap. |
| AC-6 | Applications and reviews preserve candidate relationships; duplicate reviews and invalid enum/status combinations are rejected. | API tests check missing-profile rejection, wrong-candidate review rejection, duplicate review rejection, and invalid stage rejection. Shared Zod contracts enforce reviewer/status combinations. | Partial: tested scenarios pass; not every database constraint has a direct negative test. | Add direct tests for malformed review combinations and relevant SQLite constraints if this contract is expanded. |
| AC-7 | Do not score, rank, match, recommend, or make hiring decisions automatically. | Repository guidance, API contract, model, and UI state human review as an explicit HR action. No AI decision feature is present. | In scope / documented | Keep this boundary in human review. |

## Manual and human checks

| Check | Status | Owner / next action and evidence to record |
|---|---|---|
| Role pipeline search/filter, stage and outcome controls, history after refresh and API restart | Pass in visible browser on 2026-12-14 | Implementer walkthrough on `nv/stage-change-confirmation` with fabricated data; details above. Screenshots were shown inline, not archived. |
| Source profile read-only behavior and new application creation | Pass in visible browser on 2026-12-14 | Linked one synthetic profile; source channel and unscored skills remained unchanged, and the new application started at Added to role with no outcome. |
| Reuse review eligibility, decision, and future application flow | Partial | Created a separate application from an already Approved synthetic review. No new HR decision was made. Post-approval eligibility behavior remains pending HR/product policy. |
| API failure and recovery with no false success | Pass in automated test and visible browser on 2026-12-14 | Stopped and restarted the isolated API; persisted stage stayed unchanged until refresh, Retry saved one event, and focus remained within the dialog through pending/error/recovery states before returning to the selector. |
| Keyboard navigation and narrow/wide layouts | Pass for keyboard and browser accessibility tree; platform screen reader pending | Desktop default and 390×844 override (278×603 CSS pixels); focus containment/return and no horizontal overflow observed. |
| Clean-clone startup by a person who did not implement the app | Clean local clone/setup/checks passed by the implementer; independent handoff pending | Teammate: follow `docs/delivery/handoff.md` without oral help and record setup/task/verification results. |
| GitHub Actions workflow | Added; remote run pending | Repository maintainer: record the PR check URL and result after GitHub runs it. |
| Demo timing, confusing steps, defects, and next steps | Pending | Presenter/observer: complete the observation section in `docs/delivery/demo.md`. |

## Known limits

- The visible browser walkthrough was performed by the implementer. The screenshots were captured inline but not archived, and an independent teammate has not repeated the browser pass.
- A platform screen reader was not tested; validation used the browser accessibility tree and keyboard interaction.
- No teammate independently performed the clean-clone handoff.
- Company SSO and authenticated reviewer identity are not implemented. The project remains training-only and must use fabricated records.
- Behavior of an approved future-role review after its triggering application later changes eligibility remains an HR/product decision; see `docs/backlog/reuse-review-after-decision.md`.
- CI is newly configured; no remote Actions result exists yet.
