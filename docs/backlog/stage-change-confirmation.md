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
