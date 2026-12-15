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
- On 2026-12-14, the implementer completed two consecutive synthetic post-merge audits (cycles 2 and 3) and revalidated the next latest-main baseline in cycle 4. Cycle 3 started from PR #19 merge `8fd0501` and checked compact cards at 390×844, the wide table, keyboard focus/Escape, API failure/recovery, and SQLite persistence. Cycle 4 started from PR #20 merge `9346b53`; at 1280×720 it repeated source linking, stage confirmation, synthetic review approval, API recovery/retry, reload persistence, and read-only SQLite checks. No new reproducible defect was found. A platform screen-reader pass and independent teammate walkthrough remain pending; see `docs/qa/validation-matrix.md`.
- The recursive audit closure criterion is met by the two consecutive clean full cycles, with cycle 4 confirming the result from newer `origin/main`. Human handoff, demo observation, and HR/security policy decisions remain follow-up work.
- Fill in the observation log after a demo in docs/delivery/demo.md.
- Historical AI planning/review evidence from earlier weeks is not available; use the project workflow skill on future work and record the review in the PR.

## New-person handoff checklist

- [ ] Clone the repo and follow the commands above without oral help.
- [ ] Start the app and identify the synthetic-data warning.
- [ ] Complete one small task in the UI using fabricated records.
- [ ] Run the verification commands and explain what each result covers.
- [ ] Identify the outstanding manual checks and policy limits.
- [ ] Record the person's result, questions, and follow-up owner.
