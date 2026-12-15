# Acceptance Criteria

These criteria define the working training-MVP flow. Fixtures and tests must use fabricated data only.

## Navigate between workspace sections

- At mobile widths, all workspace sections remain fully labeled and reachable without horizontal scrolling.
- Keyboard focus remains visible on each navigation control, and selecting a section shows its corresponding screen.

## Choose an appearance

- On first visit, the app follows the operating system's light or dark appearance.
- An accessible control lets a person switch between light and dark without changing the system setting.
- A manual appearance choice persists after reload and can be cleared to follow the system again.
- Text, controls, badges, and keyboard focus remain readable in both appearances.

## Keep a consistent visual identity without environment banners

- Workspace typography, color, spacing, separators, controls, cards, and navigation use a coherent visual system guided by the AI-First Learning Lab reference; the product keeps its own name and mark.
- The interface does not repeat banners that only announce synthetic data, local training, or missing SSO.
- Source-profile read-only behavior, separate role applications, future-role review eligibility, explicit human decisions, and the unauthenticated reviewer-ID limitation remain explained beside the relevant workflow or action.
- At narrow and desktop widths, removing environment banners does not obscure workflow guidance, navigation, or controls.
- Visual updates preserve the system-aware light/dark toggle, visible keyboard focus, and readable status treatments.

## Link an existing source profile

- Given a profile supplied by the source
- When an HR user links it to a role and department
- Then the application starts at Added to role with an initial history event and null outcome.
- The source profile is unchanged.
- Candidate names are not stored in the source-profile model or returned by the API; the UI and search use the fabricated candidate ID.
- Search uses the candidate ID and operational fields such as source, role, department, and unscored skills.
- At narrow widths, profile details, review eligibility, and the available action remain readable without horizontal page scrolling.
- Where the persistent sidebar and source-profile table would clip the `Link to role` action, use cards so the action remains visible. When resizing in either direction, keep whichever layout contains keyboard focus available, scroll a focused table control into view if the narrower viewport clips it, and suppress the duplicate until focus leaves it.

## Record stage and outcome separately

- Given a role application
- When HR updates its stage
- Then the current stage changes and a timestamped event is appended to that application's history.
- When HR records an outcome, the outcome changes without changing stage.
- Valid stages are Added to role, Initial screening, Screening passed, Interview, Final interview, and Decision.
- Valid outcomes are Selected, Not selected, Withdrawn, and null until entered.
- The full selected outcome label remains readable in the desktop pipeline table.

### Confirm a stage change

- Given a role application in the pipeline table or compact card view
- When HR selects a different stage
- Then the selector continues to show the persisted stage and an accessible confirmation dialog identifies the synthetic profile ID, role, department, current stage, and proposed stage.
- When HR confirms the change
- Then the application is updated once and exactly one timestamped event for the new stage is appended to its history.
- When HR cancels or presses Escape
- Then the dialog closes, the selector shows the persisted stage, and no API request or database write is made.
- When saving fails
- Then the last persisted stage is shown, the dialog explains whether data needs refreshing, and HR can retry without creating duplicate history events.
- The dialog receives initial focus, keeps keyboard focus inside, and supports Escape and Cancel. When it closes, focus returns to the triggering stage selector if that selector is still enabled and visible; if filtering removes it, a responsive layout change hides it, or stale data disables it, focus moves to the persistent stage filter.

## Preserve applications across roles

- Given a profile with an existing application
- When HR creates an application for another role, including a role in another department
- Then the new application has its own stage, history, and outcome, and the prior applications remain unchanged.

## Create a human reuse review

- Given an application with Screening passed and Final interview in stage history and outcome Not selected
- When HR requests a future-role review
- Then a Pending review references the same candidate and qualifying application.
- Given a Not selected application without both Screening passed and Final interview in its history
- When the profile is evaluated for the review queue
- Then no reuse review is created.
- A Pending review has no reviewer or review timestamp.

## Record HR's review decision

- Given a Pending reuse review
- When HR records Approved or Not approved
- Then the review stores the authenticated reviewer and review time.
- If Approved, HR may create a separate application for a future role; if Not approved, that review cannot create one.
- The review does not score, rank, match, or make a hiring decision.

## Data integrity

- Every role application references an existing profile.
- Every reuse review references the same candidate as its triggering application.
- An application can have no more than one reuse-review record.
- Invalid enum values and invalid reviewer/status combinations are rejected by shared validation or database constraints.
- Applying migrations to a database created with the initial schema preserves existing role applications and gives each a valid initial stage-history event, so API reads continue to satisfy the current contract.

## Deferred integration verification

- Operation and frontend integration tests cover migration/seed, validation, eligibility, application changes, review updates, and reloading saved data. See `docs/qa/frontend-test-plan.md` for commands and manual procedures.
- Record actual commands and results in the implementing PR. The training API supports create, read, and update operations; it does not implement delete operations.
- Do not use real candidate data until the HR policy owner approves SSO, retention, consent, and cross-department sharing.
