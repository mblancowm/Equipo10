# Frontend: connect the candidate pipeline to local SQLite

**Scope:** Build the three HR screens shown in `docs/prototypes/candidate-pipeline-mvp.html` using the existing React/Vike frontend, Hono API, shared Zod contracts, and SQLite training database.

**Acceptance:** `docs/qa/acceptance.md` — link a source profile; record stage and outcome separately; preserve applications across roles; request a human reuse review; record an HR review decision; and maintain data integrity. See `docs/qa/frontend-test-plan.md` for verification.

**Delivery:** Read profiles, applications, role options, and reviews from the API; create applications and review requests; update application stages/outcomes and review decisions; show save errors and prevent changes while data is stale. Keep source profiles read-only and skills unscored. Add no delete operation without an agreed history and retention policy.

**Data and migration:** Migration 0003 historically added an optional `display_name` column. Migration 0005 removes it from local databases. Candidate names are not stored in the current model or synthetic fixture; identify profiles by candidate ID. The seed may overwrite fixture records when rerun; initialize deliberately.

**Open for production:** Company SSO and authenticated reviewer attribution, upstream identity mapping and profile integration, permissions, consent, retention, cross-department sharing, and production storage and deployment require HR/security decisions. The local API's reviewer ID is not verified.
