# Screen Flow

This is the working training-MVP flow. The React frontend connects to the local API and SQLite. The standalone HTML prototype remains an in-memory example.

## HR journey

| Screen | HR action | Data shown or changed | Boundary |
|---|---|---|---|
| Role pipeline | Search/filter by role, department, stage, or outcome | One row per RoleApplication, including current stage and outcome | Profile remains source-owned |
| Source profiles | Find a profile and link it to a role | Source channel, descriptive skills, new application | No manual profile creation or editing |
| Application history | Select a new stage and confirm or cancel; record an outcome separately | Stage history and outcome for that role only | Cancel writes nothing; other applications remain unchanged |
| Future-role review | Review a finalist whose outcome is Not selected | Qualifying application history and review status | Human HR decision only |
| Future role | For an approved review, select a role in the same or another department | New role application, starting at Added to role | Keep prior applications and review |

## Working process values

Stages: Added to role, Initial screening, Screening passed, Interview, Final interview, Decision.

Outcomes: Selected, Not selected, Withdrawn, or empty until recorded. Stage and outcome are separate fields.

Track every application with a Final interview event. Reuse review requires Screening passed and Final interview in the history and outcome Not selected. Pending, Approved, and Not approved decisions are separate from application outcomes.

Changing an application's stage opens an accessible confirmation dialog showing the synthetic profile ID, role, department, current stage, and proposed stage. Confirm saves one stage update and one history event. Cancel or Escape closes the dialog without writing. If saving fails, the UI keeps the last persisted stage and offers a safe retry or refresh path. When saved data cannot be refreshed, stage controls are disabled; canceling returns focus to the persistent stage filter.

## Access and prototype limits

The intended user is HR/recruiting with company SSO. SSO, source-system integration, and production retention/access policy are not implemented. The local API accepts an unverified training reviewer ID; it does not identify an authenticated user. Admin and hiring-manager screens are out of scope. The local database uses fabricated data only.

## Verified walkthrough — 2026-12-14

On the post-PR #15 `origin/main` code, a fresh synthetic SQLite fixture was used to search for a source profile, create a separate application, confirm its stage changes, record an outcome separately, request and approve a training review, and create a future application in another department. Reloading the page and restarting the API against the same database preserved both applications, their separate histories, the outcome, and the review.

On the post-PR #18 `origin/main` code (`4cbd1cc`), the cycle 2 walkthrough repeated the role pipeline, source-profile linking, review, and future-application flow. It also stopped the isolated API during a stage save, verified the UI did not claim success or write a history event, restarted the API, refreshed, retried, and confirmed exactly one event was persisted. The final isolated database contained 16 profiles, 18 applications, and 5 reviews with no orphan or mismatched relationships and a clean SQLite integrity check. Detailed commands, record identifiers, keyboard results, and limits are in `docs/qa/validation-matrix.md`; screenshots were visible inline but not archived.

On the post-PR #19 `origin/main` code (`8fd0501`), cycle 3 repeated the workflow from a fresh isolated database. It linked `candidate-sample-015` to Data Analyst / Analytics as a separate application, recorded a review request and synthetic HR approval after Final interview and Not selected, then created a separate Data Analyst / Analytics application from an Analytics Consultant / Consulting application. A 390×844 compact-card pass confirmed the stage dialog content, keyboard containment, Escape cancellation without a write, and one history event after confirmation; the wide table was also checked. With the API stopped, a failed stage save kept the persisted Added to role stage and single event; after restarting, refreshing and retrying saved Initial screening with one additional event. Reload preserved the result. The isolated database ended with 16 profiles, 18 applications, and 5 reviews, with no orphan or mismatched relationships and SQLite integrity `ok`. Screenshots were shown inline but are not archived; a platform screen reader was not tested. Full evidence is in `docs/qa/validation-matrix.md`.

After fetching the latest main commit `9346b53` (PR #20), cycle 4 repeated the full synthetic workflow in an isolated SQLite file. It linked `candidate-sample-015` to Data Analyst / Analytics, recorded a stage and outcome separately, approved a review for qualifying `application-sample-006`, and created a separate future application. The source profile stayed unchanged. At 1280×720, the stage dialog showed the required context, trapped keyboard focus, and Escape canceled without a write. An API-offline save preserved the persisted state; after restart, refresh, retry, and page reload, the app showed Screening passed / Not selected with three history events. The final database had 16 profiles, 18 applications, and 5 reviews, with SQLite integrity `ok` and no orphan, mismatched, or duplicate review links. Screenshots were visible inline but not archived; a platform screen reader remains untested. See the cycle 4 record in `docs/qa/validation-matrix.md`.
