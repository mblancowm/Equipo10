# API Contract

## Status

The local training API reads and writes the existing SQLite tables for source-owned candidate profiles, role applications, stage history, and future-role reviews. It exposes no candidate-profile create, edit, or delete operation. The React frontend reads and writes application and review data through these API routes.

The API currently has no authentication or SSO. Use synthetic records only. Before real candidate data is used, HR and security owners must review identity, access, reviewer attribution, retention, consent, and cross-department sharing.

To create the local database and load synthetic records before using these endpoints, run `bun run --filter @equipo10/api db:setup` from the repository root.

## Operations

All successful responses use `{ "data": ... }`; errors use `{ "error": { "code", "message", "issues?" } }`.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `GET /api/role-options` | Return distinct role/department pairs already present in applications, plus working stage, outcome, and review-status values. There is no independent role catalog. |
| `GET /api/candidate-profiles?q=` | List source-owned profiles with every linked application, stage history, and review state. `q` matches candidate ID, optional display name, source channel, skills, and linked role/department. |
| `GET /api/candidate-profiles/{candidateId}` | Return one read-only profile with its application and review history. |
| `GET /api/role-applications?role=&department=&stage=&outcome=&q=` | List applications with linked profile, stage history, current review, and review eligibility. Filters are exact matches; `q` searches application/profile fields. |
| `GET /api/role-applications/{applicationId}` | Return one application with linked profile and review information. |
| `POST /api/role-applications` | Create a separate application from `{ candidateId, role, department }`, initially at `Added to role`. If an existing application currently meets the future-review conditions, an Approved review is required first. |
| `PATCH /api/role-applications/{applicationId}` | Update `stage`, `outcome`, or both. A changed stage appends a timestamped event; outcome stays separate from stage history. Use `outcome: null` to clear it. |
| `GET /api/reuse-reviews?status=&candidateId=` | List reviews with the profile, triggering application, and current eligibility. |
| `POST /api/candidate-profiles/{candidateId}/reuse-reviews` | Request a Pending review for `{ triggeringApplicationId }` only when the same candidate's application reached Screening passed and Final interview and has outcome Not selected. One review is allowed per triggering application. |
| `PATCH /api/reuse-reviews/{reviewId}` | Decide a Pending review with `{ status, reviewerId }`, where status is Approved or Not approved. The triggering application must still meet the review conditions. |

## Response details

- A candidate profile contains `candidateId`, `sourceChannel`, optional `displayName`, and optional unscored `skills`. Display names in the training database must be fabricated; profiles without names display their IDs.
- Application records include `applicationId`, `candidateId`, `role`, `department`, `stage`, chronological `stageHistory`, nullable `outcome`, and `updatedAt`.
- Application list/detail responses also include `candidateProfile`, nullable `reuseReview`, and `reuseReviewEligible`.
- Profile responses include all linked applications and their review state.
- Review responses include `candidateProfile`, `triggeringApplication`, and `currentlyEligible` so the UI can explain whether the original conditions still hold.
- Role options are derived from existing applications. Adding or editing a role catalog is outside this API because no role table or approved role-management workflow exists.
- Reviewer ID is caller-supplied for this unauthenticated local training API. It is not verified identity and must be replaced with an authenticated HR identity before production use.

## Validation and errors

- Validate request input and response data with the shared Zod schemas in `packages/contracts`.
- `400 VALIDATION_ERROR`: invalid query, path, or JSON payload; response includes issue paths and messages.
- `404 NOT_FOUND`: requested profile, application, or review does not exist (or the triggering application does not belong to the profile in the path).
- `409 CONFLICT`: a review/application workflow condition is not met, or a review has already been requested/decided.
- `500 INTERNAL_ERROR`: unexpected persistence or response failure.

Working stages are Added to role, Initial screening, Screening passed, Interview, Final interview, and Decision. Outcomes are Selected, Not selected, Withdrawn, or null. No scoring, ranking, matching, recommendation, source-system integration, team administration, or SSO behavior is implemented.
