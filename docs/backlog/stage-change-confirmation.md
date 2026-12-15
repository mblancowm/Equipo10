# Confirm stage changes before saving

- **Status:** Implemented and merged in PR #15; revalidated against post-merge `origin/main` on 2026-12-14.
- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#confirm-a-stage-change`

## Scope

Require an explicit confirmation before changing an application's stage in either the role-pipeline table or compact-card layout. Keep the selector at its last persisted value until the change succeeds. Show the synthetic profile ID, role, department, current stage, and proposed stage in one shared dialog.

## Acceptance

- Confirm sends one stage update and the application history gains exactly one timestamped event.
- Cancel and Escape close the dialog without an API request or database write and restore the persisted selector value.
- A failed save keeps the latest persisted state, explains when a refresh is needed, and provides a safe retry path.
- The dialog has accessible dialog semantics, a useful initial focus, keyboard focus containment, Escape/Cancel support, and restores focus to the selector.
- The same behavior is used from desktop table and compact-card selectors; verification uses fabricated records only.

## Post-merge QA finding — closed

- **Severity:** P3 UX
- **Reproduction:** Confirm a stage change, then navigate to Source profiles before another API operation.
- **Expected:** The stage-save success status is cleared when leaving the view that produced it; the persisted stage and history remain unchanged, and error/recovery messages remain available.
- **Observed:** “Stage and history saved.” remained visible on Source profiles after navigation.
- **Correction:** Success-only feedback now clears on view navigation. API errors remain visible. The frontend regression test confirms the old success status is not shown on the next view.

## Open product question

The behavior of an already-approved future-role review after its triggering application is later edited remains unresolved. This change does not alter that policy or eligibility behavior.

## Cycle 2 revalidation — 2026-12-14

From the PR #18 merge (`4cbd1cc`), the visible synthetic walkthrough reconfirmed the dialog details, initial focus, keyboard containment, Escape/Cancel without writes, exactly one history event after confirmation, reload persistence, and offline failure recovery. When both save and refresh failed, Retry remained disabled until saved data was refreshed; Cancel returned focus to the persistent stage filter. SQLite inspection showed the failed attempt did not change the persisted stage or history. After API recovery and retry, the requested stage persisted with one new event. The platform screen reader and a browser-level narrow viewport were not checked in this cycle; see `docs/qa/validation-matrix.md`.

## Cycle 3 revalidation — 2026-12-14

From the PR #19 merge (`8fd0501`), the browser pass used the compact-card layout at a 390×844 viewport and the wide table. The dialog showed the synthetic profile ID, role, department, current stage, and proposed stage. Focus began on Cancel, Tab stayed within the dialog, and Escape canceled without a write and restored focus. Confirming a change appended one event. With the isolated API stopped, a confirmed change displayed recovery guidance while the database remained at Added to role with one history event. After restarting the API, refreshing, and retrying, Initial screening persisted with exactly two history events; browser reload preserved it. A platform screen reader was not tested; see `docs/qa/validation-matrix.md`.
