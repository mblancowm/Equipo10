# Screen Flow

This is the working training-MVP flow. The React frontend connects to the local API and SQLite. The standalone HTML prototype remains an in-memory example.

## HR journey

| Screen | HR action | Data shown or changed | Boundary |
|---|---|---|---|
| Role pipeline | Search/filter by role, department, stage, or outcome | One row per RoleApplication, including current stage and outcome | Profile remains source-owned |
| Source profiles | Find a profile and link it to a role | Source channel, descriptive skills, new application | No manual profile creation or editing |
| Application history | Select a new stage and confirm or cancel; record an outcome separately | Stage history and outcome for that role only | Cancel writes nothing; other applications remain unchanged |
| Future-role review | Review a finalist whose outcome is Not selected | Qualifying application history and review status | Human HR decision only |
| Future role | For an approved review, select a role in the same or another department | New role application, starting at Added to role | Keep prior applications and review |

## Working process values

Stages: Added to role, Initial screening, Screening passed, Interview, Final interview, Decision.

Outcomes: Selected, Not selected, Withdrawn, or empty until recorded. Stage and outcome are separate fields.

Track every application with a Final interview event. Reuse review requires Screening passed and Final interview in the history and outcome Not selected. Pending, Approved, and Not approved decisions are separate from application outcomes.

Changing an application's stage opens an accessible confirmation dialog showing the synthetic profile ID, role, department, current stage, and proposed stage. Confirm saves one stage update and one history event. Cancel or Escape closes the dialog without writing. If saving fails, the UI keeps the last persisted stage and offers a safe retry or refresh path.

## Access and prototype limits

The intended user is HR/recruiting with company SSO. SSO, source-system integration, and production retention/access policy are not implemented. The local API accepts an unverified training reviewer ID; it does not identify an authenticated user. Admin and hiring-manager screens are out of scope. The local database uses fabricated data only.
