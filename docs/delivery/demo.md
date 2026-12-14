# Candidate Pipeline Demo

- **Target length:** 10 minutes
- **Audience:** Team members reviewing the local training MVP
- **Data:** Fabricated fixture records only
- **Setup:** Follow `docs/delivery/handoff.md` before the session.

## Story

An HR recruiter needs to track a person's history separately for each role. Candidate Pipeline keeps the source profile read-only, records each role's stage and outcome, and requires an explicit human review before an eligible finalist can be considered for a future role.

## Run of show

| Time | Segment | Demonstration | Criteria |
|---|---|---|---|
| 0:00–1:00 | User and need | Explain the HR user's need and the source-profile boundary. | Scope and read-only source profile |
| 1:00–3:00 | Role pipeline | Search/filter applications; show role, department, current stage, history, outcome, and unscored skills. | AC-2 |
| 3:00–5:00 | Link a profile | Open Source profiles, select a fabricated profile and role, and link it. Show Added to role and the initial history event. | AC-1 |
| 5:00–7:00 | Record progress | Select a new stage, show the confirmation details, cancel once, then confirm a stage update and set an outcome separately. Refresh and show the single saved history event and outcome. | AC-2 |
| 7:00–9:00 | Human review | Show a qualifying synthetic application, request/review it, and explain how approval permits a separate future application. | AC-3, AC-4, AC-5 |
| 9:00–10:00 | Evidence and limits | Point to the validation matrix, name the remaining manual checks, and state that SSO/reviewer authentication and production policy are not implemented. | AC-6, AC-7; handoff |

## Presenter checklist

- [ ] Start from the README entry point with the synthetic database.
- [ ] Use only fabricated sample IDs and data.
- [ ] Show the stage history and outcome as separate fields.
- [ ] Demonstrate stage-change confirmation, cancellation, and one saved history event.
- [ ] Explain that an approved future-role review creates a separate application.
- [ ] Do not imply that training reviewer IDs are authenticated.
- [ ] Do not claim unrun manual, accessibility, or CI checks passed.
- [ ] State one current limitation and the next owner/action.

## Observation log

Fill this in during the demo; do not pre-fill results.

| Item | Actual observation |
|---|---|
| Presenter / observer | |
| Actual duration | |
| Confusing step or question | |
| Criterion evidence shown | |
| Defect or follow-up | |
| CI result or link | |
| Next action and owner | |
