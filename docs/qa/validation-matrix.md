# Acceptance Validation Matrix

- **Snapshot:** 2026-12-14
- **Application base commit for post-merge audits:** `45a79e7f`
- **Evidence update branch:** `nv/qa-evidence-closeout`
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

## Implementation PR verification — 2026-12-14 (PR #15)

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

## Post-merge audit cycles — 2026-12-14

- **Starting main:** Fetched `origin/main` at `45a79e7f4c203550032134f70b87753ff5294af9`, the merge commit for PR #15. Two isolated audit branches, `nv/qa-cycle-2` and `nv/qa-cycle-3`, were based on this commit. Cycle 2 found no new issue. Cycle 3 completed the full synthetic flow and found the P3 stale-success notice below; no other runtime blocker was found. The notice fix and regression test are in the evidence update branch.
- **PR #15 checks:** GitHub's required `Quality checks / Typecheck, tests, and web build` check passed before PR #15 was merged. The post-merge audits used the resulting `origin/main` commit above.
- **Automated verification:** On the merged code before the additional evidence tests, `bun test --isolate apps/api/src/tests apps/web/tests` passed with 8 tests and 124 expectations on both audit rounds; `bun run typecheck`, the web build, and `git diff --check` passed. After adding the AC-4/5/6 cases and stale-notice regression, `bun run test` passed with 8 tests and 142 expectations; `bun run typecheck`, `bun run --filter @equipo10/web build`, and `git diff --check` passed. The first sandboxed web-build attempt could not write Vike's transient config in the isolated worktree; a permitted local rerun passed.
- **Independent review:** A separate read-only agent checked the new API boundary/constraint tests and stale-notice fix. It found no concrete blockers and independently ran the focused API/UI tests: 8 passed, 142 expectations.
- **Fresh database reproducibility:** `DATABASE_PATH=/private/tmp/candidate-pipeline-rebuild-qa-20261214.sqlite bun run --filter @equipo10/api db:setup` ran twice on the same fresh database. Each run completed with 16 profiles, 16 applications, and 4 reviews. Read-only SQL found zero orphan applications, zero orphan reviews, zero duplicate review/application links, and `PRAGMA foreign_key_check` returned no rows.
- **QA-state investigation:** Read-only inspection found the exact state in `/private/tmp/equipo10-manual-qa-20261214.sqlite`: `application-sample-001` is at Final interview with outcome Selected, an Approved review (`hr-synthetic-qa-01`), and 10 history events. The eight other available isolated QA databases (`candidate-pipeline-goal-cycle1`, `candidate-pipeline-goal-cycle1-focusfix`, `candidate-pipeline-qa-cycle2`, `candidate-pipeline-qa-cycle3`, `candidate-pipeline-rebuild-qa`, `candidate-pipeline-notice-fix`, `equipo10-setup-check`, and `equipo10-gap-validation`) show the clean fixture state: Interview, null outcome, no review, and 4 history events. The Approved/Selected record is modified synthetic QA state, not seed data. No record was changed. The Reuse review screen hides creation from the now-ineligible review; Source profiles and `POST /role-applications` can allow a new application when no prior application is currently eligible. Whether a prior approval remains usable after edits is an HR/product decision.
- **End-to-end browser run:** In the visible in-app browser at `http://localhost:5173/`, using the fresh SQLite database, searched for `candidate-sample-015`, linked it to Data Analyst / Analytics, confirmed changes to Screening passed and Final interview, set Not selected without changing stage history, requested a Pending review, recorded a synthetic training approval (`qa-reviewer-cycle3`), and created a separate API Developer / Technology application. After reloading the page and restarting the API against the same database, the original application remained Final interview / Not selected with 3 history events and an Approved review; the new application remained Added to role / null outcome with 1 history event. SQLite then contained 16 profiles, 18 applications, and 5 reviews.
- **Stage dialog and keyboard:** Cancel and Escape left the persisted stage and history unchanged; confirming changed only the selected application's stage and added one event. Focus initially landed on Cancel, Tab/Shift+Tab stayed within the dialog, Escape returned focus to the selector, and the browser accessibility tree exposed `role=dialog`, `aria-modal`, a title, and a description. The current desktop browser viewport was 1540×1093. Narrow-layout evidence from the prior PR #15 walkthrough is recorded above (390×844 requested viewport, 278×603 CSS viewport, no horizontal overflow). No browser console errors were recorded.
- **Screenshots:** The post-merge pipeline and synthetic-review walkthrough screenshots were displayed inline. They could not be saved under `docs/qa/evidence/` through the available browser capture interface and are not archived in the repository.

### Reproduced UX finding and fix

- **P3 — stale success notice on view navigation.** After confirming a stage update and switching to Source profiles, the “Stage and history saved.” status remained visible on the unrelated screen. Expected: clear the success status when navigating to another view while preserving the new persisted data and keeping error guidance available. Observed: the prior success message remained until another data action. Fixed by clearing success-only notices on view navigation; the API/UI regression suite now checks this behavior. Errors remain visible across navigation so the user does not lose recovery guidance.

## Product acceptance criteria

| ID | Acceptance criterion | Automated evidence | Result | Remaining check |
|---|---|---|---|---|
| AC-1 | Linking a source profile creates a separate application at Added to role with an initial history event and null outcome; the source profile stays unchanged. | API test creates an application and compares source fields. Frontend test creates an application through the UI and checks the count. Manual walkthrough linked a synthetic source profile and confirmed the separate application and unchanged source fields. | Pass in automated tests and manual walkthrough | Independent teammate walkthrough remains useful. |
| AC-2 | Stage changes append history; outcome changes remain separate; values follow the shared enums. | API test checks stage-history sequence and outcome. UI tests cover confirm, cancel, and retry; manual walkthrough confirmed table/card behavior and saved history after reload. Invalid stage request is rejected. | Pass in automated tests and manual walkthrough | Platform screen-reader validation remains pending. |
| AC-3 | Applications across roles/departments remain separate and prior applications remain unchanged. | API test creates an approved future application in Operations and checks the earlier history. Manual walkthrough created a separate API Developer application from an Approved synthetic review. | Pass in automated tests and manual walkthrough | Independent teammate walkthrough remains useful. |
| AC-4 | Only a qualifying application can receive one Pending reuse review with no reviewer or review timestamp. | API test verifies `application-sample-014` is Not selected with Screening passed and Interview but no Final interview, reports it ineligible, rejects the request with 409, and confirms review count is unchanged. API/UI tests cover a valid Pending review and duplicate rejection. The browser walkthrough requested a review after a qualifying synthetic history. | Pass in automated tests and manual walkthrough | None for local training behavior. |
| AC-5 | HR records Approved or Not approved; only Approved enables a separate future application. | API tests confirm a Not approved but otherwise eligible review blocks a new application, a Pending review blocks creation until decision, and Approved permits a separate future application. Browser walkthrough recorded a synthetic reviewer decision and created the future role in another department. | Partial: training workflow passes; reviewer identity is caller-supplied, not authenticated. | SSO/authenticated reviewer attribution remains a production policy and implementation gap. |
| AC-6 | Applications and reviews preserve candidate relationships; duplicate reviews and invalid enum/status combinations are rejected. | API tests cover missing profile, wrong-candidate review, duplicate review, invalid stage, and invalid reviewer/status request combinations. Direct SQLite tests reject an invalid review status, Pending with reviewer fields, and a cross-candidate review reference. Read-only database checks found no orphan or duplicate review links. | Pass for the documented training constraints | Keep DB checks aligned if the schema/contract expands; production authorization remains out of scope. |
| AC-7 | Do not score, rank, match, recommend, or make hiring decisions automatically. | Repository guidance, API contract, model, and UI state human review as an explicit HR action. No AI decision feature is present. | In scope / documented | Keep this boundary in human review. |

## Manual and human checks

| Check | Status | Owner / next action and evidence to record |
|---|---|---|
| Role pipeline search/filter, stage and outcome controls, history after refresh and API restart | Pass in visible browser on 2026-12-14 | Implementer walkthrough on `nv/stage-change-confirmation` with fabricated data; details above. Screenshots were shown inline, not archived. |
| Source profile read-only behavior and new application creation | Pass in visible browser on 2026-12-14 | Linked one synthetic profile; source channel and unscored skills remained unchanged, and the new application started at Added to role with no outcome. |
| Reuse review eligibility, decision, and future application flow | Pass for the local training workflow | Full synthetic flow requested a qualifying review, recorded Pending then Approved with a fabricated reviewer ID, and created a separate cross-department role application. No real HR decision was made. Post-approval eligibility behavior after later edits remains pending HR/product policy. |
| API failure and recovery with no false success | Pass in automated test and visible browser on 2026-12-14 | Stopped and restarted the isolated API; persisted stage stayed unchanged until refresh, Retry saved one event, and focus remained within the dialog through pending/error/recovery states before returning to the selector. |
| Keyboard navigation and narrow/wide layouts | Pass for keyboard, browser accessibility tree, and recorded narrow/wide views; platform screen reader pending | Current desktop viewport 1540×1093; prior narrow check requested 390×844 and rendered at 278×603 CSS pixels, with no horizontal overflow. Focus containment/return and Escape were checked. |
| Clean-clone startup by a person who did not implement the app | Clean local clone/setup/checks passed by the implementer; independent handoff pending | Teammate: follow `docs/delivery/handoff.md` without oral help and record setup/task/verification results. |
| GitHub Actions workflow | PR #15 and the first PR #16 head passed required Quality checks. The first PR #16 run warned that `actions/checkout@v4` targets Node.js 20 while the runner uses Node.js 24; this branch upgrades checkout to `@v7`, with checks for the new head pending. | Confirm the latest PR head passes required checks before merge. |
| Demo timing, confusing steps, defects, and next steps | Pending | Presenter/observer: complete the observation section in `docs/delivery/demo.md`. |

## Known limits

- The visible browser walkthrough was performed by the implementer. The screenshots were captured inline but not archived, and an independent teammate has not repeated the browser pass.
- A platform screen reader was not tested; validation used the browser accessibility tree and keyboard interaction.
- No teammate independently performed the clean-clone handoff.
- Company SSO and authenticated reviewer identity are not implemented. The project remains training-only and must use fabricated records.
- Behavior of an approved future-role review after its triggering application later changes eligibility remains an HR/product decision; see `docs/backlog/reuse-review-after-decision.md`.
- Required Quality checks passed for PR #15 and the first PR #16 head. The first PR #16 run emitted a non-blocking warning because `actions/checkout@v4` targets Node.js 20 while the runner uses Node.js 24. This branch upgrades checkout to `@v7`; the latest PR head must pass before merge.
