# Candidate Pipeline Handoff

## Purpose and current state

Candidate Pipeline is a local training MVP for HR. It tracks role-specific hiring history and explicit human future-role reviews. The React/Vike frontend uses the Hono API, shared Zod contracts, and a local Drizzle/SQLite database.

The three screens are Role pipeline, Source profiles, and Reuse review. Profiles are read-only source references. Every new role uses a separate application. Skills are descriptive and unscored.

## Start from a clone

Use Bun 1.4.5 or the version specified by the repository's CI workflow. From the repository root:

    bun install
    bun run --filter @equipo10/api db:setup
    bun run dev

Open http://localhost:5173. The API listens at http://localhost:3001/api. The setup command applies pending migrations and loads the fabricated fixture into data/equipo10.sqlite.

The seed upserts the fixture and can overwrite changes to seeded records. Use db:setup only when initializing or restoring the fixture. Set DATABASE_PATH to use another database file.

## Verify and investigate

    bun run typecheck
    bun run test
    bun run --filter @equipo10/web build

See docs/qa/validation-matrix.md for criterion-to-test mapping, recent commands, outcomes, and manual checks. See docs/qa/frontend-test-plan.md for the UI/API procedures.

## Product and data boundaries

- Use only fabricated candidate records.
- Do not create or edit upstream candidate profiles.
- Do not add AI scoring, ranking, matching, recommendations, or automated hiring decisions.
- Company SSO is not implemented. Training reviewer IDs are supplied by the caller and are not authenticated.
- Do not connect real candidate data until the HR policy owner approves identity mapping, access, reviewer attribution, retention, consent, and cross-department sharing.
- The local database and app are not production infrastructure.

## Known open checks

- A teammate who did not implement the flow must complete the clean-clone steps above without oral help and record the outcome.
- On 2026-12-14, the implementer completed the synthetic browser flow, keyboard focus/Escape, and API failure/recovery checks from PR #18 merge `4cbd1cc`; see `docs/qa/validation-matrix.md`. A narrow browser viewport and platform screen-reader check remain pending for the latest cycle.
- PR #18 is merged as `4cbd1cc`; its required Quality check passed before merge. Cycle 2 found no new reproducible defect; one further full post-merge audit remains.
- Fill in the observation log after a demo in docs/delivery/demo.md.
- Historical AI planning/review evidence from earlier weeks is not available; use the project workflow skill on future work and record the review in the PR.

## New-person handoff checklist

- [ ] Clone the repo and follow the commands above without oral help.
- [ ] Start the app and identify the synthetic-data warning.
- [ ] Complete one small task in the UI using fabricated records.
- [ ] Run the verification commands and explain what each result covers.
- [ ] Identify the outstanding manual checks and policy limits.
- [ ] Record the person's result, questions, and follow-up owner.
