# Team 10 · Candidate Pipeline

Candidate Pipeline is a local training MVP for HR to track role-specific hiring history and review finalists for future roles. The React/Vike frontend reads and updates applications and human review records through the Hono API and SQLite. Candidate profiles are source references and remain read-only.

## Run the local training app

Install Bun (the project was checked with Bun 1.4.5), then from the repository root run:

```sh
bun install
bun run --filter @equipo10/api db:setup
bun run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs at `http://localhost:3001/api`. The setup command applies migrations and loads 16 fabricated profiles with sample applications and reviews into `data/equipo10.sqlite`. The database file is ignored by Git.

**Run `db:setup` only when you want to initialize or restore the sample fixture.** The seed upserts fixture records, so running it again can overwrite changes made to seeded applications and reviews. It does not delete records omitted from a later fixture. To apply pending migrations without reseeding, use:

```sh
bun run --filter @equipo10/api db:migrate
```

Set `DATABASE_PATH` for the API to use another SQLite file. The frontend defaults to `http://localhost:3001/api`; `VITE_API_BASE_URL` can point it to a different compatible API before starting the frontend. The training API currently allows browser requests from `http://localhost:5173`.

Run only one workspace with `bun run dev:api` or `bun run dev:web`.

## Verification

```sh
bun run typecheck
bun run test
bun run --filter @equipo10/web build
```

The tests use temporary SQLite databases and fabricated data. See `docs/qa/validation-matrix.md` for current criterion-by-criterion evidence and open checks, and `docs/qa/frontend-test-plan.md` for the manual procedures. `docs/delivery/demo.md` and `docs/delivery/handoff.md` cover the demonstration and transfer. The frontend work is tracked in `docs/backlog/frontend-sqlite-integration.md`; remaining training-readiness work is tracked in `docs/backlog/training-readiness-closeout.md`.

GitHub Actions runs the typecheck, test suite, and web build for pull requests targeting `main` and pushes to `main` (`.github/workflows/quality.yml`). The remote result must be checked on each pull request; a local pass does not establish that CI passed.

## MVP data rules

Working stages: Added to role, Initial screening, Screening passed, Interview, Final interview, Decision. Outcomes: Selected, Not selected, Withdrawn, or null until entered.

A human HR review can approve future consideration after Screening passed and Final interview are in the history and the outcome is Not selected. A future role creates a separate application. Skills are descriptive and unscored. The API has no delete operation.

## Training limitations

The app has no company SSO or upstream recruiting-system connection. Reviewer IDs are entered for training and are not authenticated. Use fabricated records only until an HR policy owner has approved identity mapping, access, reviewer attribution, retention, consent, and cross-department sharing. The local database is not production infrastructure.
