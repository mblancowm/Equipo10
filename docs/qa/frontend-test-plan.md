# Frontend and API verification

Backlog item: `docs/backlog/frontend-sqlite-integration.md`. Acceptance criteria: `docs/qa/acceptance.md`. Use fabricated data only.

## Automated checks

From the repository root:

```sh
bun run typecheck
bun run test
bun run --filter @equipo10/web build
```

The isolated API tests create a temporary SQLite database, apply migrations, seed synthetic records, reject invalid or ineligible requests, create an application, record stage history and outcome, request and decide a review, create a separate future application, and reopen the SQLite file to check persistence. The frontend tests render the React screens, load the API responses, create an application, change its stage, reload the screen, and record a training review decision. The tests use separate temporary databases and do not modify the normal training database.

## Manual checks

1. Initialize a fresh local database with `bun run --filter @equipo10/api db:setup` and start the app with `bun run dev`. Do not rerun the seed on a database containing changes you want to keep.
2. In Role pipeline, search and filter at a wide table viewport and a compact-card viewport. Select a different stage and confirm the dialog shows the synthetic profile ID, role, department, current stage, and proposed stage. Cancel and press Escape in separate attempts; confirm the persisted selector value and history remain unchanged. Confirm a change once; verify exactly one timestamped history event is appended, while an outcome update remains separate. Check initial focus, Tab/Shift+Tab containment, Escape, focus return, and the dialog's accessible name/description. Refresh and restart the API; confirm saved values remain.
3. In Source profiles, choose or enter a role and department and link a profile. Confirm the new application starts at Added to role, has no outcome, and does not alter the source profile or any prior application.
4. For a fabricated application that reached Screening passed and Final interview with outcome Not selected, request an HR review. Confirm ineligible applications cannot request a review and that each application has at most one review.
5. In Reuse review, record a training reviewer ID and an HR decision. For an approved review, create another application and check that previous history is preserved. If the triggering application later becomes ineligible, observe and record the current review-screen and API behavior; the expected future-role-creation policy is pending an HR/product decision, so do not treat either behavior as an accepted policy.
6. Stop the API while a stage confirmation is open, then confirm the proposed change. Confirm the last persisted stage remains visible, the dialog explains the save failure, and retry is available only after saved data is refreshed when needed. Restart the API, refresh saved data, retry, and verify history contains one new event. Check keyboard navigation and layouts at narrow and wide widths.

**Known limitation:** SSO is not implemented. A training reviewer ID is caller-supplied; it is not authenticated and therefore does not yet meet the production reviewer identity requirement.
