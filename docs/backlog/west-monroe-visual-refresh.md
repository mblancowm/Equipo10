# Align the workspace UI with the program visual identity

- **Backlog item:** This document
- **Acceptance reference:** `docs/qa/acceptance.md#keep-a-consistent-visual-identity-without-environment-banners`
- **Scope:** Refine the Candidate Pipeline interface using the visual language of the AI-First Learning Lab program, remove redundant training-environment banners, and preserve the workflow safeguards where they inform an action.

## Acceptance

- [x] Use a warm, light canvas; deep navy text; blue and restrained magenta accents; clear green status; bold sans-serif headings; airy spacing; fine separators; and quietly bordered cards.
- [x] Retain Candidate Pipeline's own product name and mark; do not copy the West Monroe logo.
- [x] Remove repeated synthetic-data, local-training, and SSO-status announcements from the workspace chrome.
- [x] Keep read-only source-profile behavior, separate-role creation, qualifying-review criteria, human approval, and the unauthenticated reviewer-ID limitation beside the related actions.
- [x] Preserve responsive navigation, the system-aware theme preference, visible keyboard focus, stage confirmation, error/retry behavior, and existing workflow outcomes; the existing automated regressions passed.
- [x] Validate the three workspace sections at 320, 375, 1280, and 1600 CSS pixels in light and dark themes; use fabricated records only.

## Progress

- [x] UI, acceptance criteria, and backlog wording updated; no API, schema, or data changes.
- [x] Full `bun run test` suite — 20 tests passed, 225 expectations; `bun run typecheck`, web production build, and `git diff --check` passed.
- [x] Visible browser walkthrough covered all three sections at 320, 375, 1280, and 1600 CSS pixels, in light and dark themes; restored the browser to the system theme.
- [x] Fixed the mobile source-profile search field's 260px height; its rendered height is about 44px at the tested widths.
- [x] Added the upstream IBM Plex Sans OFL notice to the public assets and verified the production build emits it beside the font files.
- [x] Screenshots were shown inline; this browser capture interface cannot archive them in the repository. Platform screen-reader testing remains pending.
- [x] Final independent diff review found no blocking issue in the implementation, accessibility, privacy, workflow safeguards, dependency licensing, or QA evidence.
- [x] Recorded the checks, exact responsive matrix, screenshots, and remaining limits in `docs/qa/validation-matrix.md`.
