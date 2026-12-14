# Candidate Pipeline Change Workflow

## Objective

Make a small, reviewable change to the local Candidate Pipeline training MVP while keeping acceptance criteria, shared contracts, SQLite data, API behavior, UI, and validation evidence aligned.

## When to Use It

Use this workflow when planning, implementing, reviewing, or validating a repository change for Candidate Pipeline.

## Context and Inputs

- Read AGENTS.md first.
- Read docs/product/brief.md, docs/requirements-and-plan.md, and docs/qa/acceptance.md for scope and criteria.
- For data changes, also read docs/data/model.md, the migrations, and the synthetic fixture.
- For API/UI changes, read docs/api/contract.md and docs/product/screen-flow.md.
- Use fabricated data only. Do not infer production policy from fixtures.

## Workflow

1. Identify the acceptance criterion and a backlog item before editing; write down dependencies and the smallest useful change.
2. Ask AI for a bounded change plan and proposed checks using the repository context. A human reviews the plan before implementation.
3. Keep shared Zod contracts, API routes, database schema/migrations/seed, and UI behavior aligned. Do not edit upstream profiles.
4. Add or update focused tests using fabricated data. Do not add AI scoring, ranking, matching, recommendations, or automated hiring decisions.
5. Review the diff with a teammate. Run only relevant documented commands and record actual commands/results in the PR.
6. Update the validation matrix, handoff, or product documents when behavior or evidence changes.
7. List unresolved manual checks, migration impact, security limitations, and the next owner/action.

## Expected Result

A small change linked to an acceptance criterion and backlog item, with a human-reviewed diff, aligned contracts/data/UI, and truthful verification evidence.

## Checks

From the repo root, use the checks relevant to the change:

    bun run typecheck
    bun run test
    bun run --filter @equipo10/web build

For database changes, also start from an empty synthetic database with the documented db:setup workflow and inspect persisted state. Record a command only after running it.

## Limits and Human Review

- Candidate data in fixtures and screenshots must be fabricated.
- Candidate profiles are read-only source references.
- A future-role review is a human HR decision; it is not a hiring outcome.
- SSO and authenticated reviewer attribution are not implemented.
- Do not use real candidate data before the HR policy owner approves identity mapping, access, retention, consent, and cross-department sharing.
- A human reviews AI-proposed plans, diffs, hiring-domain behavior, migration effects, and the PR evidence.

## Example

For a new application field, link the change to an acceptance criterion; update the shared schema and migration; adjust the seed with fabricated values; update the API contract and UI; add tests for normal and invalid cases; rebuild a temporary database; then record the commands/results and a teammate's review in the PR.
