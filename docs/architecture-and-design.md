# Architecture and Design

## Current state

The local training app has a Bun workspace, Hono API, React/Vike frontend, shared Zod contracts, and SQLite persistence through Drizzle. The frontend reads source references and manages role applications and human reviews through the API.

## Components

- Web: React + Vike; pipeline, source profiles, and reuse-review screens use the API.
- API: Bun + Hono; exposes health, read-only profiles, application operations, and review operations.
- Contracts: shared Zod schemas for profiles, applications, stage history, and future-role reviews.
- Data: Drizzle over Bun SQLite for the local training MVP. Migration 0001 creates profiles/applications; 0002 adds application department/history and the future-role review table; 0003 adds an optional display name; 0004 backfills initial stage history for legacy applications.
- Source system: owns candidate profiles; connection and synchronization are not implemented.

## Data flow

The local flow is Web → API → SQLite. A profile is a read-only source reference. Each role application contains its own department, stage history, and outcome. A future-role review references the same candidate and a qualifying prior application.

A review is eligible only when the prior application passed screening, reached Final interview, and has outcome Not selected. HR's explicit Approved decision enables consideration for a future role; it is not an automated ranking or selection. A future role is a new application.

## Access and security

The intended persona is HR/recruiting with company SSO, which is not implemented. There is no admin console or manager access in the working MVP. The fixture's reviewer ID is synthetic. Do not store real candidate data before policy approval.

## Technical boundary

SQLite is for a local training database. Production hosting, backup/recovery, SSO, retention, consent, and department-sharing controls are not covered by these migrations.

## Verification and follow-up

See `docs/backlog/frontend-sqlite-integration.md` and `docs/qa/frontend-test-plan.md`. Before real-data use, resolve the policy and identity decisions above. Keep the contract, model, acceptance criteria, migration, and fixture aligned.
