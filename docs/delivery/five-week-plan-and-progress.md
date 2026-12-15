# Five-Week Delivery Plan and Repository Progress

**Progress snapshot:** 2026-12-11
**Merged baseline assessed:** 30a03e6 (main, merge commit for PR #11)
**Closeout work:** branch `nv/close-training-gaps` (working tree changes not yet committed)
**Source:** the five AI-First Learning Lab week pages linked below.

This document translates the page content into English and keeps its week order, shared work, four work focuses, examples, teamwork notes, and exit gates. The appointment-booking examples are copied as examples from the training pages; they illustrate the pages and are not Candidate Pipeline acceptance criteria. File paths on the pages are examples and should be adapted to this repository.

The initial progress assessment below is a point-in-time comparison with tracked repository evidence at commit 5deb6ad. The current re-evaluation is recorded in the addendum before it. Actions, deliverables, examples, and exit gates are assessed separately from the pages' explanations of why the work matters. Commands are marked passed only when they were run; manual and remote checks remain open until someone records their result.

## Status key

- **Done** — the repository contains the requested artifact or implementation, with relevant tracked evidence.
- **Partial** — some of the work exists, but a named part, integration, review, or result is missing.
- **Not evidenced** — the repository does not record enough evidence to claim completion.
- **Deferred / not applicable** — the page item is an illustrative example or belongs to a future policy/production decision, rather than this training MVP.

## Week 1 — Discover, Plan, and Design

**Page:** [Week 1 — Define the project and prepare the foundation](https://westmonroe-cloud.com/secure/apps/128/ai-first-training-program/semanas/01)

### Page outcome

The team understands the problem, agrees on scope, and prepares the plan, architecture, monorepo, and base skills before development begins.

### What to do this week

1. **Discovery & Research:** Understand who will use the solution, what problem it solves, how the current process works, and which limits must be respected.
2. **Requirements & Planning:** Agree on observable objectives, scope, exclusions, acceptance criteria, project tasks, and dependencies.
3. **Architecture & Design:** Draw the components and end-to-end flow; agree on contracts, data, technical decisions, and screen states.
4. Create the monorepo with an initial structure and commands; define base skills that capture the team's context, rules, and checks.

### Leave these deliverables in the repository

- Application context and problem.
- Scope, objectives, and criteria.
- Project plan and dependencies.
- Architecture and design document.
- Initial monorepo with instructions for getting started.
- Base skills agreed for the project.

### Shared team foundation

The work focuses help coordinate the team; they do not replace shared decisions and deliverables.

1. **Discovery & Research:** Research the user, need, current flow, constraints, and assumptions to validate.
2. **Requirements & Planning:** Define objectives, in-scope and out-of-scope work, acceptance criteria, plan, dependencies, and team coordination.
3. **Architecture & Design:** Design components and data flow, document decisions, and prepare the repository work structure.

The team prepares:

- **Application context:** Who uses it, what need it addresses, the current flow, and applicable constraints.
- **Scope and objectives:** The intended result, what is included and excluded, and how success will be recognized.
- **Project plan:** Milestones, tasks, dependencies, coordination between work focuses, and planned checks.
- **Architecture and design:** Components, web → API → data flow, contracts, initial model, and technical decisions.
- **Prepared monorepo:** Initial structure, conventions, start commands, and useful context for people and agents.
- **Base skills:** Reusable workflows with a goal, context, steps, expected result, and human controls.

The team chooses names and locations for these materials to fit the repository.

### Work-focus guide

#### Backend / API — Make the conversation between the interface and API explicit before implementation

**Create**

- docs/api/contract.md
- packages/contracts/src/index.ts

**Result:** docs/api/contract.md and shared types are agreed before dependent tickets are split.

**How to do it this week**

1. Identify the operations required to complete the selected flow.
2. Specify inputs, responses, validations, and errors with a concrete example.
3. Review the contract with Frontend, Data, and QA; clarify which layer owns each rule.

**Why it matters:** Frontend needs to know fields and errors before connecting screens. Data validates that the contract can be persisted, and QA can write cases without guessing how the system should behave.

**How to verify it:** Review one success example and one error example with Frontend, Data, and QA. Request names, response names, and errors must match the screen flow, criteria, and model.

**Example — A contract the team reviews**

    GET /api/availability?serviceId=S-1&date=2026-11-04
    200 { data: [{ startsAt: "2026-11-04T09:00:00", available: true }] }

    POST /api/appointments
    { serviceId: "S-1", startsAt: "2026-11-04T09:00:00" }
    201 { data: { id: "APT-101", serviceId: "S-1", startsAt: "2026-11-04T09:00:00", status: "booked" } }

#### Database — Define the minimum data and rules that must remain true

**Create**

- docs/data/model.md

**Result:** docs/data/model.md and an initial versioned synthetic fixture.

**How to do it this week**

1. Draw entities from the flow and criteria, not from future assumptions.
2. Clarify identifiers, relationships, required fields, states, and constraints.
3. Prepare a small, repeatable, recognizable synthetic dataset for the normal case and one boundary case.

**Why it matters:** A minimum model avoids storing unnecessary data and lets Backend implement rules based on agreed relationships and constraints instead of local assumptions.

**How to verify it:** Every piece of data that appears in a criterion or contract has a defined place. Review relationships, required fields, and constraints; use synthetic data in a repeatable example.

**Example — Model and starting data**

    Service(id, name, durationMinutes) · AvailabilityRule(id, weekday, startTime, endTime) · Appointment(id, serviceId, startsAt, status).
    A unique constraint or transaction must prevent two active appointments in the same slot.

    Synthetic fixture:
    [{"id":"S-1","service":"Initial consultation","durationMinutes":30},{"id":"S-2","service":"Follow-up","durationMinutes":45}]
    [{"date":"2026-11-04","start":"09:00","available":true},{"date":"2026-11-04","start":"09:30","available":false}]

#### Frontend — Turn the agreed flow into screens and states the user can understand

**Create**

- docs/product/screen-flow.md

**Result:** docs/product/screen-flow.md with screens, actions, states, and contract fields.

**How to do it this week**

1. Draw the screen-by-screen journey and the action that starts each step.
2. For every screen, describe loading, result, empty, and error states; do not assume data will always be present.
3. Confirm contract names and shapes with Backend before creating fake UI responses.

**Why it matters:** The map lets QA derive cases and helps Backend and Data understand what must happen before building. It also prevents designing screens around responses the contract does not provide.

**How to verify it:** Every flow step has an action, contract fields, and loading, success, empty, and error states. QA confirms every criterion can be observed on a screen.

**Example — Flow and screen states**

    A person who runs a small business and needs to organize appointments.

    Flow: Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.

    At every step, agree on: loading · result · empty · error.

#### QA / Testing — Facilitate team agreements and turn them into checks another person can repeat

**Create**

- docs/product/brief.md
- docs/qa/acceptance.md

**Result:** docs/product/brief.md and docs/qa/acceptance.md with team scope and Given / When / Then criteria.

**How to do it this week**

1. Facilitate the whole team's definition of user, need, scope, and exclusions before writing tickets.
2. Turn each agreed criterion into an initial condition, an action, and an observable result.
3. Add at least one boundary case, one invalid case, and one empty-state or error case.
4. Confirm with Frontend that states and messages help a user recover; agree on evidence and a verification command.

**Why it matters:** The brief sets limits on the work; observable criteria let all four areas build and review the same outcome.

**How to verify it:** Every criterion states an initial context, action, and observable result. Include the normal flow, a boundary, an invalid input, and an empty or error case; confirm everything fits the brief's scope.

**Example — Turn a team agreement into a test**

    User: A person who runs a small business and needs to organize appointments.
    Problem and flow: Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.
    In scope: Check available slots; create an appointment.
    Out of scope: External calendars.

    Given the team is using synthetic appointment-booking data
    When the person completes the flow
    Then an occupied time slot cannot be booked again.

    Add one invalid example and one example with no results.

### Teamwork

Everyone participates in Discovery, Requirements, and Architecture. The work focuses advance pieces of work while the group reviews and agrees on context, scope, plan, architecture, monorepo, and skills together.

### Exit gate

Any team member can explain the problem, scope, and architecture; find the plan and monorepo instructions; and use the base skills to begin the development week.

## Week 2 — Develop and Build

**Page:** [Week 2 — Build the agreed flow](https://westmonroe-cloud.com/secure/apps/128/ai-first-training-program/semanas/02)

### Page outcome

Develop the prioritized scope in small increments; every change must meet a criterion and receive review.

### What to do this week

1. Choose the first prioritized flow and split it into small tickets with a criterion, dependencies, and a way to verify each one.
2. Before implementation, give AI the repository context, ticket, and contracts; review the proposed plan and tests.
3. Build increments that follow the architecture. Include the test or evidence that demonstrates each criterion.
4. Have another person review the diff, run relevant checks, and record commands, results, and open work in the PR.

### Leave these deliverables in the repository

- The first flow developed in increments.
- Tickets linked to criteria and dependencies.
- Small PRs with human review.
- Build, lint, and relevant tests with results.
- Changes and open work ready to integrate in week 3.

### Work-focus guide

#### Backend / API — Build one operation at a time and preserve the agreed contract

**Create**

- apps/api/src/routes/<resource>.ts
- apps/api/src/services/<resource>.ts
- apps/api/test/<operation>.test.ts

**Result:** One implemented and tested operation, with a PR linking the criterion and reporting actual commands and results.

**How to do it this week**

1. Start from one prioritized operation and criterion; review the contract's request, response, and error example.
2. Ask AI for a change and test plan within the approved structure; review the plan before editing.
3. Implement the smallest rule that meets the criterion and cover the normal case plus at least one error or invalid input.
4. In the PR, link the criterion, explain the diff, and record checks that were actually run.

**Why it matters:** Separating the HTTP route from the business rule makes changes easier to test. The route preserves the agreed contract and the test catches changes that break it.

**How to verify it:** Compare a normal and invalid case with the agreed contract. Confirm status, response, and error; record the real commands and results in the PR.

**Example — Contract-guided implementation**

    GET /api/availability?serviceId=S-1&date=2026-11-04
    200 { data: [{ startsAt: "2026-11-04T09:00:00", available: true }] }

    POST /api/appointments
    { serviceId: "S-1", startsAt: "2026-11-04T09:00:00" }
    201 { data: { id: "APT-101", serviceId: "S-1", startsAt: "2026-11-04T09:00:00", status: "booked" } }

    Before the PR: validate the input, cover a normal response and an error, and link the criterion “An occupied time slot cannot be booked again.”

#### Database — Make the flow's data creatable and reconstructible in any clone

**Create**

- apps/api/src/db/schema.ts
- apps/api/drizzle/<version>_<change>.sql
- apps/api/src/db/seed.ts

**Result:** A versioned migration and synthetic seed another person can apply to an empty database.

**How to do it this week**

1. Confirm every field and rule comes from the agreed model and criteria; do not add data to anticipate future needs.
2. Implement a versioned migration and rules that protect flow integrity, without relying on local manual changes.
3. Prepare a small, synthetic, repeatable seed; use stable identifiers so the team can compare results.
4. Test the migration from zero and document commands for preparing or resetting data.

**Why it matters:** The schema, migration, and seed let any team member reconstruct the same initial state without editing their database by hand.

**How to verify it:** Starting from an empty database, apply migrations and load the seed. Repeat the process and confirm stable IDs, data integrity, and reproducible results; record the commands used.

**Example — Reproducible schema change**

    Model: Service(id, name, durationMinutes) · AvailabilityRule(id, weekday, startTime, endTime) · Appointment(id, serviceId, startsAt, status).
    A unique constraint or transaction must prevent two active appointments in the same slot.

    The migration creates the structure; the seed loads synthetic data only:
    [{"id":"S-1","service":"Initial consultation","durationMinutes":30},{"id":"S-2","service":"Follow-up","durationMinutes":45}]
    [{"date":"2026-11-04","start":"09:00","available":true},{"date":"2026-11-04","start":"09:30","available":false}]

    Include a documented command to reset the environment.

#### Frontend — Build the main path with the contract and clear user states

**Create**

- apps/web/pages/<flow>/
- apps/web/src/<flow-components>/
- apps/web/test/<flow>.test.ts

**Result:** A navigable interaction aligned with the contract and with its main states checked.

**How to do it this week**

1. Build a small screen or interaction and connect it to the agreed contract.
2. If the API is not ready, use only the team's fixture and make the remaining integration work visible.
3. Show loading, success, empty, and error states with messages that explain what happened and the next step.
4. Review labels and keyboard navigation; include the corresponding check in the PR.

**Why it matters:** A screen built against the contract avoids invented responses. Visible states help a person understand what happened and what action they can take.

**How to verify it:** Check the interaction against the agreed contract or fixture. If using a fixture, record that limitation and the integration point still open. Review loading, success, empty, error, and keyboard access.

**Example — Interface states**

    Flow: Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.

    1. Loading: say that the app is checking.
    2. Result: show the data and the next action.
    3. Empty: explain what the user can change.
    4. Error: explain how to recover.

#### QA / Testing — Turn criteria into checks and review each increment as it is built

**Create**

- docs/backlog/T-###-<topic>.md
- apps/api/test/ or apps/web/test/
- docs/qa/test-plan.md

**Result:** Tests linked to criteria and observed results recorded in PRs.

**How to do it this week**

1. Derive test cases from agreed criteria before reviewing a change: normal, invalid, and boundary cases.
2. Put each test in the appropriate layer and avoid duplication without a clear reason.
3. For every PR, confirm which criterion it covers, review the diff, and run the documented check.
4. Record the observed result, defects, and checks still open for integration.

**Why it matters:** Testing during implementation finds defects while a change is still small. Traceability lets the team see what is covered and what still needs integration.

**How to verify it:** Every test links to a criterion and has a documented command. Record the actual result, defects, and cases still open; distinguish what ran from what has not yet been checked.

**Example — Ticket and test linked**

    Problem: the person needs to check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.
    In scope: Check available slots.
    Out of scope: External calendars.
    Criterion: An occupied time slot cannot be booked again.

    Normal test: complete the flow.
    Boundary case: An appointment that was created appears when checking availability.
    Evidence: command, actual result, and PR link.

### Teamwork

A reviewer from another work focus confirms the criterion, tests, and open work. Agree on contract changes as a team before continuing. Paths are examples; adapt them to the repository.

### Exit gate

The flow advances in small increments; every PR links a criterion, records actual checks, and has human review. The work still needed for week 3 integration is clear.

## Week 3 — Integrate and Build

**Page:** [Week 3 — Connect the pieces into a working flow](https://westmonroe-cloud.com/secure/apps/128/ai-first-training-program/semanas/03)

### Page outcome

Combine the week 2 increments, connect the interface, API, and data, and maintain a reproducible build for the whole team.

### What to do this week

1. Choose a priority vertical flow and agree on integration order, affected contracts, and how to check it.
2. Connect the interface to the real API and persistence; complete the journey without relying on local fixtures.
3. After each integration, run the build and relevant checks; record the result and integrated change.
4. Resolve incompatibilities together. If a contract, model, or decision must change, agree on the adjustment and communicate it to every work focus.

### Leave these deliverables in the repository

- Priority flow connected from interface to data.
- Integrated build the team can repeat.
- Integration checks with recorded results.
- Shared contracts, decisions, and blockers updated.

### Work-focus guide

#### Backend / API — Connect the operation to the rule and real data while preserving the agreed contract

**Create**

- apps/api/src/routes/<resource>.ts
- apps/api/src/services/<resource>.ts
- apps/api/test/<integrated-flow>.test.ts

**Result:** An operation connected to persistence, a response compatible with the contract, and an integrated check.

**How to do it this week**

1. Coordinate the request, response, and errors Frontend needs to display.
2. Connect the route to the business rule and data layer; avoid temporary responses that hide integration failures.
3. Run the integrated case with synthetic data and fix discrepancies in format, validation, or state.

**Why it matters:** An API connected to real behavior avoids making the interface look complete while the rule or data remains isolated.

**How to verify it:** From the interface or an integration check, send one valid and one invalid operation. Confirm the response, persisted state, and errors match the contract.

**Example — Verify a connected operation**

    POST /api/appointments → 201 { id: "APT-101", status: "booked" }

    The screen shows the created appointment and a later query returns the same record. Use routes and formats defined by the project.

#### Database — Make the integrated operation read and save data consistently

**Create**

- apps/api/src/db/schema.ts
- apps/api/drizzle/<version>_<change>.sql
- apps/api/src/db/seed.ts

**Result:** Reproducible migrations and seed; the flow leaves the expected state in the database.

**How to do it this week**

1. Apply migrations and synthetic data with the same commands documented for the team.
2. Walk through the complete flow and review the relationships, constraints, and states saved by each operation.
3. Repeat the journey and confirm it creates no duplicates and does not depend on manually loaded data.

**Why it matters:** Integration reveals whether the layers interpret the model's relationships and states in the same way.

**How to verify it:** Rebuild the database following repository instructions, run the flow, and inspect the persisted result. Confirm relationships and constraints with the same synthetic fixture.

**Example — Follow the data through the flow**

    When creating an appointment, confirm that Appointment retains the agreed serviceId and time. Check availability again and verify that the same time is no longer shown as free.

#### Frontend — Replace test data with the real response and connect every step of the journey

**Create**

- apps/web/src/<flow-components>/
- apps/web/test/<flow>.test.ts
- docs/product/screen-flow.md if behavior changes

**Result:** A complete journey connected to the API, with visible states based on its real responses.

**How to do it this week**

1. Connect each action to its endpoint and agreed fields; remove the temporary fixture from that flow.
2. Check loading, result, empty, and API error states, with a clear action to continue when possible.
3. Walk through the flow with Backend and Data; record contract differences instead of compensating for them only in the UI.

**Why it matters:** Real integration shows how the product behaves across layers and allows differences to be fixed where they originate.

**How to verify it:** Complete the flow from the interface with synthetic data. Confirm each response is represented correctly and that errors and empty states give the user direction.

**Example — Remove a fixture from the flow**

    The available-slots list queries the integrated API. If there are no results, the screen shows an empty state; if the query fails, it preserves useful context and explains how to try again.

#### QA / Testing — Check the connected journey and expose places where layers disagree

**Create**

- docs/qa/test-plan.md
- apps/api/test/ or apps/web/test/
- docs/backlog/T-###-<blocker>.md

**Result:** A repeatable end-to-end check and integration blockers with clear reproduction steps.

**How to do it this week**

1. Prepare synthetic data and a known starting point so the flow can be repeated from the interface.
2. Observe the complete journey and confirm what happened on screen, in the API, and in persistence.
3. When it fails, record steps, expected and observed results, affected layer, and evidence useful for reproducing it.
4. After the fix, repeat the same case and confirm the integrated build still works.

**Why it matters:** An end-to-end check finds disconnections that component-by-component checks do not reveal.

**How to verify it:** Another team member must be able to repeat the case using the recorded instructions and data. Include the build status and any limitation carried into week 4.

**Example — Record a cross-layer failure**

    Criterion: A confirmed appointment no longer appears as available.

    Record the initial state and steps from the UI; compare the API response and the next availability query. Record where the result diverges and repeat the same case after the fix.

### Teamwork

Integrate as one team: every combined change needs a check and one person responsible for communicating its result. If the contract must change, agree on the impact before other work focuses continue. Paths and names are examples; adapt them to the repository.

### Exit gate

The team completes the priority flow with interface, API, and data connected; can rebuild and run it using shared instructions; and makes clear what will be validated in week 4.

## Week 4 — Integrate and Validate

**Page:** [Week 4 — Validate that the flow meets the agreement](https://westmonroe-cloud.com/secure/apps/128/ai-first-training-program/semanas/04)

### Page outcome

Compare the integrated product with its acceptance criteria, review boundaries and regressions, and leave clear evidence of what works and what remains.

### What to do this week

1. Walk through the entire flow and connect each priority criterion to observable evidence and a result: passes, fails, or remains pending.
2. Cover the normal case, boundaries, invalid inputs, empty states, and recovery from errors; also review keyboard access and small screens.
3. Record discrepancies with reproducible steps and expected and observed results; agree whether each is a defect or a scope change.
4. Fix prioritized defects, run related regressions, and repeat the relevant build, tests, and CI checks.

### Leave these deliverables in the repository

- Criteria and validation evidence matrix.
- Agreed coverage of normal, boundary, error, and recovery cases.
- Prioritized, reproducible defects corrected with a checked regression.
- Build and automated checks with recorded results.

### Work-focus guide

#### Backend / API — Check responses and errors against the agreed criteria and contract

**Create**

- apps/api/test/<operation>.test.ts
- apps/api/src/routes/<resource>.ts
- apps/api/src/services/<resource>.ts
- docs/api/contract.md if the agreement changes

**Result:** Evidence that responses and errors meet criteria; defects found have a checked regression.

**How to do it this week**

1. Link every API criterion to a request, expected response, and corresponding test case.
2. Check transaction boundaries, validations, error codes, and response compatibility.
3. If a discrepancy appears, record its cause and agree with the team whether to fix it or update the contract.

**Why it matters:** Reproducing the defect first protects the team from fixing the wrong symptom. Keeping the contract aligned prevents Frontend from guessing or creating a second interpretation.

**How to verify it:** Confirm the case fails before the fix and passes afterwards. Compare the real response with the contract and record the request, fixture, expected result, and observed result.

**Example — Reproduce before fixing**

    GET /api/availability?serviceId=S-1&date=2026-11-04
    200 { data: [{ startsAt: "2026-11-04T09:00:00", available: true }] }

    POST /api/appointments
    { serviceId: "S-1", startsAt: "2026-11-04T09:00:00" }
    201 { data: { id: "APT-101", serviceId: "S-1", startsAt: "2026-11-04T09:00:00", status: "booked" } }

    1. Repeat the request using the repository fixture.
    2. Record the current and expected responses.
    3. Add a test that fails before the fix.
    4. Confirm that the contract remains compatible.

#### Database — Verify data integrity in normal and boundary cases

**Create**

- apps/api/src/db/schema.ts if the model changes
- apps/api/src/db/seed.ts
- apps/api/test/<persistence>.test.ts
- docs/data/model.md if rules change

**Result:** Evidence of integrity and persistence for the main cases and their boundaries.

**How to do it this week**

1. Restart the database and load the seed from zero to find hidden local dependencies.
2. Check relationships, duplicates, states, and history after the flow operations.
3. Verify earlier and new migrations apply in order and are documented.

**Why it matters:** Integrity review reveals lost data, broken relationships, or duplicates that a superficial demo could miss.

**How to verify it:** Rebuild the database from zero, run the integrated flow, and restart the application. Check relationships, constraints, and persistence with the same synthetic fixture.

**Example — Integrity check**

    After completing “Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot”:
    - Confirm Service(id, name, durationMinutes) retains its relationships.
    - Restart the application and query the result again.
    - Compare the persisted state with the synthetic fixture.

#### Frontend — Validate that every screen communicates the result and helps the user recover from errors

**Create**

- apps/web/src/<flow-components>/
- apps/web/test/<flow>.test.ts
- docs/product/screen-flow.md if a state changes

**Result:** Flow states checked with real responses, clear recovery, and a basic accessibility review.

**How to do it this week**

1. Use the real contract response and confirm names, states, and formats with Backend.
2. Check loading, success, empty, validation-error, and conflict states; preserve input when it helps recovery.
3. Check labels, keyboard navigation, and small-screen adaptation using the agreed cases.

**Why it matters:** Criteria are met only when behavior is correct and the user can understand the result and continue, including after a recoverable error.

**How to verify it:** Test the integrated flow using real responses: loading, success, empty, validation error, and conflict. Confirm the message explains the problem and offers a safe next step.

**Example — Connected error response**

    If an operation in “Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot” fails, the screen should preserve useful context, explain the problem in plain language, and offer a safe next action. Also verify loading, success, and empty states against the integrated API.

#### QA / Testing — Test the system as a user and help the team resolve discrepancies with evidence

**Create**

- docs/qa/test-plan.md
- docs/backlog/T-###-<defect>.md
- docs/qa/validation-matrix.md or the repository's equivalent artifact

**Result:** Criteria traceable to tests, reproducible findings, and regression evidence.

**How to do it this week**

1. Run the agreed end-to-end normal, boundary, invalid, empty, and error cases when they apply to the flow.
2. If there is a discrepancy, help the team decide whether it is a defect, missing rule, or scope change; record the agreement.
3. Record the defect's initial state, steps, expected result, observed result, and evidence.
4. After the fix, repeat the case and related regressions; update the criterion's result and evidence.

**Why it matters:** Evidence helps the team distinguish a defect from a missing rule or scope change and lets another person repeat the check.

**How to verify it:** Record the initial state, steps, and expected and observed results. After a fix, repeat the same case and update the matrix with its evidence and result.

**Example — Decide and report a defect**

    Related criterion: An appointment that was created appears when checking availability.

    First, the team decides whether this is a defect, missing rule, or scope change.
    Steps: start with the fixture → complete the flow → observe the result.
    Expected: the criterion is met.
    Observed: record the exact result.
    After the fix: repeat the same case and save evidence.

### Teamwork

Review the evidence together and decide whether each discrepancy is a defect, a missing rule, or a scope change. Assign an owner and recheck the fix. Paths and names are examples; adapt them to the repository.

### Exit gate

Priority criteria have an evidence-backed result; agreed regressions pass; and remaining risks, defects, and limits have an owner and a next step.

## Week 5 — Demonstrate

**Page:** [Week 5 — Tell the story and demonstrate the result](https://westmonroe-cloud.com/secure/apps/128/ai-first-training-program/semanas/05)

### Page outcome

Explain the need, demonstrate the flow using validation evidence, and make the limits and next steps clear.

### What to do this week

1. Organize the demo around the user, need, objective, and flow the team built.
2. Demonstrate the flow in the validated version and explain which criteria it meets, using week 4 evidence and naming a known limitation.
3. Before presenting, check from a clean clone that another person can start the application by following the README.
4. Close with known limitations, lessons learned, and the next project steps.

### Leave these deliverables in the repository

- Demo script with the problem, objective, journey, and demonstrated criteria.
- Cloneable repository with updated instructions.
- Final evidence and status for priority criteria.
- Handoff and next steps.

### Work-focus guide

#### Backend / API — Leave an API another person can run, understand, and safely change

**Create**

- README.md
- docs/api/contract.md
- apps/api/test/
- PR handoff

**Result:** Updated README and contract, recorded checks, and a clear Backend handoff.

**How to do it this week**

1. Check that published routes, errors, and contracts match final behavior.
2. Write the actual commands to install, start, verify, and rebuild from a clean clone.
3. Close each PR with its decision, checks run, known limits, and a clear way to continue.

**Why it matters:** A new person needs to know how to start and check the API, what its contract is, and which limits remain open before changing it.

**How to verify it:** Follow the instructions from a clean clone and run the documented commands. Compare contract and behavior; the handoff identifies evidence, open items, and the next step.

**Example — Verifiable instructions**

    README: install dependencies → start API → run checks → inspect /api/healthz.

    For this project, document actual commands, required variables, final contract, and how to identify known errors. Never include secrets.

#### Database — Prove the model and data can be rebuilt without local team files

**Create**

- docs/data/model.md
- apps/api/drizzle/
- apps/api/src/db/seed.ts
- docs/qa/test-plan.md

**Result:** Evidence of migration and seed from zero, plus instructions and limitations in docs/data/.

**How to do it this week**

1. From an empty database, apply all migrations and load the synthetic seed.
2. Repeat the main operations and confirm persistence after restarting the application.
3. Document model assumptions, fixture limits, and how to prepare a new environment.

**Why it matters:** Repeatable migrations and seed remove dependency on a local database and let the next person check behavior from zero.

**How to verify it:** From an empty database, apply all migrations, load synthetic data, complete the flow, and restart. Record commands and observed results, not only that it worked.

**Example — Test from an empty database**

    1. Create a new database.
    2. Apply migrations in order.
    3. Load the synthetic fixture:
       [{"id":"S-1","service":"Initial consultation","durationMinutes":30},{"id":"S-2","service":"Follow-up","durationMinutes":45}]
       [{"date":"2026-11-04","start":"09:00","available":true},{"date":"2026-11-04","start":"09:30","available":false}]
    4. Complete “Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.”
    5. Restart and confirm the changes are still available.

#### Frontend — Leave a complete, demonstrable, accessible flow that the repository's next owner can understand

**Create**

- apps/web/pages/
- apps/web/src/
- docs/product/screen-flow.md
- docs/delivery/demo.md

**Result:** A demo-ready flow and a handoff describing screens, states, and known limits.

**How to do it this week**

1. Walk through the application from the documented entry point and fix blockers in the main flow.
2. Check errors and empty states, labels, keyboard navigation, and small-screen presentation.
3. Record every known visual or functional limitation in the handoff, not only in the oral demo.

**Why it matters:** An accessible, documented interface lets another person run the journey and understand its states without needing the builder to explain it.

**How to verify it:** Walk through the flow from the README using a keyboard and a small screen. Check empty and error states, and document any known visual or functional limit in the demo.

**Example — Demo journey**

    Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot.

    Before presenting, confirm every step has clear labels and visible responses, shows loading/error states, and works with a keyboard and on a small screen.

#### QA / Testing — Coordinate final checks, transfer, and demonstration of the team's agreed criteria

**Create**

- docs/delivery/demo.md
- docs/qa/test-plan.md
- docs/delivery/handoff.md

**Result:** docs/delivery/demo.md, a clean-clone checklist, and evidence for each criterion with handoff findings.

**How to do it this week**

1. With the team, organize the demo around the user, need, flow, met criterion, and known limitation.
2. If possible, invite someone who did not implement the flow to clone the repository and follow the README.
3. Observe whether they can start the application, complete a small task, and explain how to verify it.
4. Select synthetic demo data and record timing, confusing steps, evidence, defects, and CI result.

**Why it matters:** An independent handoff checks whether the repository teaches enough to run, verify, and continue the project, beyond a demo prepared by its authors.

**How to verify it:** Ask someone who did not implement the flow to clone the repo and follow the README without oral help. Record whether they started it, completed a task, and explained how to verify it; adapt the duration to the agreed demo time.

**Example — Demo and a new-person checklist**

    Script: 1 min user — “A person who runs a small business and needs to organize appointments”; 4 min flow — “Check available slots, choose a service and time, confirm the appointment, and cancel it to free the slot”; 2 min criterion — “An occupied time slot cannot be booked again”; 2 min checks and limitation — “External calendars”; 1 min next step.

    □ Clone the repo and follow the README without oral help.
    □ Start the app with synthetic data.
    □ Complete a small task and record its checks.
    □ Explain what remains and where to continue.

### Teamwork

Distribute the demo so the team's decisions and contributions are visible. If possible, invite someone who did not implement the flow to try the start-up instructions in the README. Adapt the example paths and artifacts to the repository.

### Exit gate

The demo explains the need, shows the flow in a validated version, and supports priority criteria with evidence. The repository has enough instruction for another person to get started.

## Current Readiness Update — 2026-12-14

This update supersedes the older point-in-time statuses below where new evidence is available. The week-page content above remains the translated reference; this section records what has since been verified and what still needs a person.

| Week | Current status | Evidence and remaining work |
|---|---|---|
| 1 — Discover, plan, design | Mostly complete | Product scope, architecture, data model, contracts, acceptance criteria, and a project-specific workflow exist. Team agreement on the workflow and orientation evidence remain pending. |
| 2 — Develop and build | Partial | API, SQLite, shared contracts, and UI are integrated. Automated checks now pass locally; CI is configured. Historical AI plans, ticket-by-ticket evidence, and reviews from prior work cannot be reconstructed. |
| 3 — Integrate and build | Verified for the local training flow | PR #20 is merged at `9346b53`. Cycle 4 from that latest main commit repeated the synthetic UI/API/SQLite review flow and confirmed persistence after reload and API recovery; see `docs/qa/validation-matrix.md`. |
| 4 — Integrate and validate | Two consecutive full clean post-merge audits completed; latest-main revalidation also passed | Cycles 2 and 3 passed migration/setup, relationship and integrity checks, visible browser QA, and recovery checks without a new reproducible defect. Cycle 3 covered compact cards at 390×844 and the wide table; cycle 4 used 1280×720 and repeated the flow from the newer main commit. A platform screen-reader pass remains pending. |
| 5 — Demonstrate | Partial | Demo script and handoff exist. A teammate who did not implement the app still needs to repeat the handoff, and an observer needs to complete the demo log. Screenshots from cycles 2–4 were inline only and could not be archived. |

### Automated checks and data evidence

| Check | Result | Scope / limit |
|---|---|---|
| `bun install --no-save --frozen-lockfile` in the isolated cycle 2 worktree | Passed | Installed 111 packages from the committed lockfile. |
| `bun run test` on PR #18 merged baseline | Passed | 12 tests, 0 failures, 165 expectations. |
| `bun run typecheck` | Passed | API, contracts, and web workspaces completed. |
| `bun run --filter @equipo10/web build` | Passed | Vite client and server builds completed after a permitted retry for a transient-file permission error. |
| `DATABASE_PATH=<isolated-temp-file> bun run --filter @equipo10/api db:setup` (twice) | Passed | Both runs reported 16 fabricated profiles, 16 applications, and 4 reviews. |
| Cycle 4 `bun install --frozen-lockfile`, typecheck, tests, and web build | Passed | Installed 111 packages; typecheck passed; 12 tests and 165 expectations passed; Vite client and server builds passed after the permitted retry described in the validation matrix. |
| Cycle 4 repeated `DATABASE_PATH=/private/tmp/candidate-pipeline-cycle4-20261214.sqlite bun run --filter @equipo10/api db:setup` | Passed | Both runs reported 16 profiles, 16 applications, and 4 reviews before browser changes. |
| Post-walkthrough SQLite checks | Passed | 16 profiles, 18 applications, and 5 reviews; no orphan/mismatched/duplicate review relationships, no foreign-key violations, and integrity check `ok`. |
| GitHub Actions | PR #20 merged at `9346b53`; the current evidence PR's remote check result is tracked in GitHub | Workflow covers typecheck, tests, and web build on PRs to `main` and pushes to `main`. |

Cycle 3 from PR #19 main (`8fd0501`) repeated `bun run test` (12 tests, 165 expectations), `bun run typecheck`, `bun run --filter @equipo10/web build`, and `git diff --check`; all passed. The QA agent ran database setup twice in an isolated file, each time reporting 16 profiles, 16 applications, and 4 reviews. The visible walkthrough database ended with 16 profiles, 18 applications, and 5 reviews, with no orphan relationships or foreign-key errors and integrity check `ok`.

The cycle 2 browser flow used the visible in-app browser at 1265×712 with fabricated records. It covered search/filter and empty state, stage confirmation and cancellation, source-profile read-only behavior, separate future-role application creation, outcome/review, API failure/recovery, retry, and persistence after reload. The browser was not resized to a narrow viewport in this cycle; the platform screen reader was not tested. Screenshots appeared inline but could not be archived.

The cycle 3 browser flow used the compact-card layout at 390×844 and the reset wide viewport. It covered empty search, stage filtering, accessible stage confirmation with Escape cancellation, source-profile linking, separate future-role creation after synthetic approval, offline save failure, API restart, refresh/retry, and persistence after reload. Screenshots appeared inline but could not be archived; a platform screen reader was not tested.

Cycle 4 started from fetched `origin/main` at PR #20 merge `9346b53`. It repeated setup and the browser flow using a separate SQLite file. The visible 1280×720 walkthrough linked `candidate-sample-015` without changing its source profile, confirmed/canceled a stage change with keyboard focus checks, changed outcome separately, approved the qualifying `application-sample-006` review as a synthetic reviewer, and created a separate Data Analyst / Analytics application. Stopping the API produced a clear failed-save state without changing the persisted stage or event count; after restart, refresh and retry saved Screening passed with exactly three events, which survived browser reload. The database ended at 16 profiles, 18 applications, and 5 reviews with integrity `ok` and no orphan/mismatched/duplicate review links. The old modified QA-only `application-sample-001` remains untouched and separate from the seed. The app's browser accessibility tree and keyboard behavior were inspected; a platform screen reader was not tested. Screenshots appeared inline but could not be archived.

### Remaining human checks

| Check | Owner / next action |
|---|---|
| Independent browser flow and screen-reader pass | Frontend/QA teammate: repeat `docs/qa/frontend-test-plan.md`, check a narrow viewport and stage focus after resize, and add observed results to `docs/qa/validation-matrix.md`. |
| Recursive audit closure | Cycles 2 and 3 are the two consecutive clean audits documented in the validation matrix; cycle 4 revalidated the newer main commit and found no new reproducible defect. No additional code-audit cycle is required for this goal. |
| Independent clone and handoff | Teammate who did not implement the app: follow `docs/delivery/handoff.md` without oral help and record setup, small task, and verification explanation. |
| Demo timing and confusing steps | Presenter/observer: fill the log in `docs/delivery/demo.md`. |
| SSO, reviewer identity, access, retention, consent, cross-department sharing | HR/security policy owner: decide before any real candidate data is considered. Keep this app synthetic-only meanwhile. |

Historical planning/review evidence from earlier weeks is not recreated or backfilled. Use `skills/candidate-pipeline-workflow.md` for future changes and record human review in the implementing PR.

## Initial Repository Progress Evaluation — baseline 2026-12-11

The detailed item-by-item tables below preserve the original assessment at commit `5deb6ad`. Treat them as historical baseline evidence; the current status is in the 2026-12-14 update above.

### Snapshot and interpretation

- **Commit evaluated:** 5deb6ad. The local branch nv/candidate-pipeline-api-endpoints was fast-forwarded from 89840c2 to origin/main. It is four commits ahead of its old origin/nv/candidate-pipeline-api-endpoints tracking ref and has not been pushed by this update.
- **Tracked project evidence:** README, product brief and screen flow, requirements and plan, architecture/design, API contract, data model and migrations, synthetic seed, acceptance criteria, frontend test plan, integration backlog item, API routes, shared Zod contracts, frontend API client, React screens, and API/UI test files.
- **Local-only note:** PROJECT_CONTEXT_FROM_ASSETS.md is untracked. It is not treated here as a committed team deliverable.
- **Verification boundary:** This review inspected files and Git history only. It did not run tests, build, lint, CI, a clean-clone setup, or manual checks. Therefore code/tests being present is not reported as a passing result.
- **Project safety boundary:** Use fabricated data only. SSO and authenticated reviewer identity are not implemented. Do not use real candidate data until the policy decisions in the README and project guidance are approved.

### Week 1 progress

**Overall: Mostly done.** The product context, working scope, acceptance criteria, architecture, data model, screen flow, and monorepo instructions are present. A project-specific set of base skills and a fully actionable dependency plan are not evidenced.

| Page item | Status | Repository evidence and remaining work |
|---|---|---|
| Identify the user, need, current process, and constraints | Done | docs/product/brief.md and docs/requirements-and-plan.md state the HR user, training-MVP need, source-profile boundary, and policy limits. |
| Agree on observable goals, scope, exclusions, criteria, tasks, and dependencies | Partial | Scope and acceptance criteria are documented in docs/requirements-and-plan.md and docs/qa/acceptance.md. The repo does not provide a complete milestone/dependency schedule for the whole five-week plan. |
| Design components, end-to-end flow, contracts, data, technical choices, and screen states | Done | docs/architecture-and-design.md, docs/api/contract.md, docs/data/model.md, and docs/product/screen-flow.md cover these decisions. |
| Create the monorepo, initial structure, start commands, and base skills | Partial | Bun workspaces and documented commands exist. skills/template.md exists, but a set of project-specific skills agreed by the team is not evidenced. |
| Leave application context and problem | Done | docs/product/brief.md and README.md. |
| Leave scope, objectives, and acceptance criteria | Done | docs/requirements-and-plan.md and docs/qa/acceptance.md. |
| Leave project plan and dependencies | Partial | A current implementation sequence exists in docs/requirements-and-plan.md; a week-by-week milestone/dependency plan does not. |
| Leave architecture and design | Done | docs/architecture-and-design.md and the supporting contract, model, screen-flow, and SQLite decision docs. |
| Leave a monorepo with getting-started instructions | Done | README.md includes install, database setup, application start, API/web URLs, typecheck/test/build commands, and the fixture caveat. |
| Leave agreed base skills | Not evidenced | Only the generic skills/template.md is tracked. |
| Explain discovery, requirements/planning, and architecture as shared team work | Partial | The docs contain the decisions, but no tracked team agreement record confirms how they were jointly reviewed. |
| Week 1 example: appointment API contract | Deferred / not applicable | The appointment endpoint is a training example. Candidate Pipeline has its own API contract in docs/api/contract.md. |
| Week 1 example: appointment model and fixture | Deferred / not applicable | Service, AvailabilityRule, Appointment, and appointment fixture are illustrative. Candidate Pipeline's separate model and synthetic fixture are in docs/data/model.md and apps/api/src/db/seed.ts. |
| Week 1 example: appointment screen flow and states | Deferred / not applicable | The appointment journey is illustrative. Candidate Pipeline's actual screen flow is documented in docs/product/screen-flow.md. |
| Week 1 example: appointment Given/When/Then test | Deferred / not applicable | The appointment criterion is illustrative. Candidate Pipeline criteria are in docs/qa/acceptance.md. |
| Week 1 exit gate: any member can explain scope/architecture, find instructions, and use base skills | Partial | Core repo instructions and design documents exist. Agreed project-specific base skills and evidence of team orientation are missing. |

### Week 2 progress

**Overall: Partial.** Backend, database, and frontend work is implemented in small merged increments, with automated test files and a manual plan. The repository does not record current test/build results or evidence that AI plans, individual tickets, and each PR were reviewed as specified by the page.

| Page item | Status | Repository evidence and remaining work |
|---|---|---|
| Pick the first priority flow and split it into small tickets with criteria, dependencies, and checks | Partial | docs/qa/acceptance.md and docs/backlog/frontend-sqlite-integration.md link the integration work to acceptance. Per-operation tickets and dependency links are not fully evidenced. |
| Give AI repository context, ticket, and contract; review its plan and tests before implementation | Not evidenced | No tracked record of the AI context, proposed plan, or human plan review was found. |
| Build architecture-aligned increments and include checks/evidence for each criterion | Partial | API, persistence, UI, and test files are present. Actual command output and criterion-level evidence are not recorded in the current repository docs. |
| Review each diff with another person, run pertinent checks, and record commands/results/open work in the PR | Partial | The changes arrived through merged PRs in Git history; README and docs/qa/frontend-test-plan.md list checks. The inspected repository does not include the actual per-PR review notes and results for every check. |
| First flow developed in increments | Done | API endpoint work and connected frontend are separate commits/PR merges in Git history; implementation is in apps/api/src/routes/candidate-pipeline.ts and apps/web/. |
| Tickets linked to criteria and dependencies | Partial | The integration backlog item links acceptance criteria; complete ticket-level dependency coverage is not evidenced. |
| Small PRs with human review | Partial | Merged PRs are visible in Git history. The local evidence does not establish reviewer comments or review of each required criterion. |
| Build, lint, and relevant tests with results | Partial | Test/build commands and test plans exist, and API/UI tests are checked in. This review did not run them, and no per-command results are recorded here. |
| Work ready for week 3 integration | Done | The current main commit includes the API, SQLite-backed routes, shared contracts, and connected three-screen frontend. Week 3 still needs its own repeatable integration evidence. |
| Backend files: route, service, operation test | Partial | apps/api/src/routes/candidate-pipeline.ts and apps/api/src/tests/pipeline.test.ts exist. A separate apps/api/src/services/<resource>.ts layer shown by the page is not present; business operations are in the route module. |
| Backend result and steps: contract-led operation, invalid/normal case, PR-linked criterion and real check output | Partial | Contract validation and API tests cover normal and invalid/conflict paths in source. A separate reviewed operation PR with recorded run output was not evidenced. |
| Database schema, versioned migration, and seed | Done | apps/api/src/db/schema.ts, migrations 0001–0003, and apps/api/src/db/seed.ts exist. |
| Database result and steps: empty-database setup, stable synthetic IDs, documented reset/setup | Partial | README documents db:setup and migrations; API tests create a temporary DB. Setup is not freshly verified in this review. The seed upserts fixture rows and may overwrite edits to seeded records, as README warns. |
| Frontend page/components/test and clear main states | Done | The three screens, API client, loading/error/empty feedback, labels, and UI tests are in apps/web/. |
| Frontend temporary fixture disclosure and keyboard/label check | Partial | The integrated screens use API data and include accessible labels. A project test result for keyboard navigation is not recorded. |
| QA backlog/test artifact and criterion-linked cases | Partial | docs/qa/frontend-test-plan.md, apps/api/src/tests/pipeline.test.ts, apps/web/tests/pipeline.test.tsx, and the integration backlog item exist. Some individual normal/invalid/error cases are covered in code, but actual results are not recorded. |
| QA result: separate executed checks from untested cases and list integration pending work | Partial | The plan distinguishes manual and automated checks, but this snapshot has no completed results table. |
| Week 2 appointment examples | Deferred / not applicable | Contract, fixture, interface-state, and ticket examples use an appointment system. They are training illustrations; Candidate Pipeline's equivalent acceptance behavior is tracked in docs/qa/acceptance.md. |
| Week 2 exit gate: criterion-linked, human-reviewed PRs with actual checks and clear integration work | Partial | Merged code and test artifacts exist; per-PR check output and outstanding-integration evidence are incomplete. |

### Week 3 progress

**Overall: Implemented, verification evidence still partial.** The code connects the Candidate Pipeline UI to the API and SQLite. Repeatable end-to-end execution, repeat-run/idempotency observations, and the integrated build results have not been recorded in this review.

| Page item | Status | Repository evidence and remaining work |
|---|---|---|
| Select a vertical flow, integration order, affected contracts, and checks | Done | docs/product/screen-flow.md, docs/api/contract.md, docs/qa/acceptance.md, and docs/qa/frontend-test-plan.md define the working flow and checks. |
| Connect the UI to the real API and persistence without local fixtures | Done | apps/web/src/api.ts calls the API; apps/api/src/routes/candidate-pipeline.ts reads/writes SQLite. The UI test wires its requests to the API with a temporary database. |
| After integration, run build and checks and record actual results | Partial | README.md documents typecheck/test/build commands; tests exist. No run was made for this review, and the repository does not show a week 3 build/results log. |
| Resolve contract/model incompatibilities together and communicate changes | Partial | Shared Zod contracts and docs were updated with the integration. A durable integration decision/blocker log is not evidenced. |
| Priority flow connected interface-to-data | Done | The role pipeline, source-profile linking, and human review screens use API-backed data and actions. |
| Reproducible integrated build | Partial | README documents Bun install, db setup, app start, and build. A clean-room run and build result are not recorded here. |
| Integration checks and results | Partial | API and UI integration-oriented tests and a manual test plan exist. Test results and observed end-to-end evidence are not recorded. |
| Shared contracts, decisions, and blockers updated | Partial | Contract/model/screen-flow documentation is present. No consolidated week 3 integration decision or blocker report is recorded. |
| Backend route, business rule, persistence, contract, and integrated test | Partial | Routes persist profile/application/review operations and validate shared Zod schemas. Tests exercise API and SQLite; this review did not run them, and no separate service module exists. |
| Database migrations and seed applied with documented commands | Partial | README lists setup/migration commands and migrations/seed exist. The empty-db and repeat-run result is not recorded. |
| Database flow relationships, constraints, state, and duplicate prevention checked by repeating the journey | Partial | Schema and API enforce important relationships and conflict rules; tests inspect persisted state. No executed repeat-flow/no-duplicate evidence was found. |
| Frontend actions use endpoints and agreed fields; flow fixture removed | Done | apps/web/src/api.ts validates real API responses and sends mutations; the page uses API state rather than a local flow fixture. |
| Frontend loading/result/empty/error states and next action | Done in implementation; not revalidated | The React page includes loading, empty, error and refresh behavior. The required live/manual check was not run during this review. |
| Frontend differences coordinated with Backend/Data | Partial | Shared contract and API client exist. No tracked integration-difference log or resolution record is present. |
| QA synthetic starting point and repeatable UI/API/persistence flow | Partial | Deterministic fixture, test setup, and manual steps are documented. Another-person execution evidence is not recorded. |
| QA defect record and same-case retest | Not evidenced | No week 3 cross-layer blocker or defect record with before/after evidence was found. |
| QA build status and week 4 carryover limits | Partial | The frontend test plan identifies checks and a known SSO/reviewer limitation. No week 3 build result or explicit carryover list is recorded. |
| Week 3 appointment examples | Deferred / not applicable | Appointment responses, serviceId checks, availability, and empty/error list are illustrative. They do not replace Candidate Pipeline's own tests or criteria. |
| Week 3 exit gate | Partial | Connected code and shared setup instructions exist. Rebuild/run evidence and a clear week 4 carryover list still need to be recorded. |

### Week 4 progress

**Overall: Partial.** Acceptance criteria, API/UI test files, and manual validation steps exist. A populated pass/fail/pending matrix, recorded execution results, regression evidence, and keyboard/small-screen results are not present in the repository snapshot.

| Page item | Status | Repository evidence and remaining work |
|---|---|---|
| Map each priority criterion to observable evidence and pass/fail/pending result | Partial | docs/qa/acceptance.md maps product behaviors; docs/qa/frontend-test-plan.md maps manual checks. No completed validation matrix with results was found. |
| Cover normal, boundary, invalid, empty, recovery, keyboard, and small-screen cases | Partial | Tests cover several normal/invalid/conflict/error paths; the manual plan asks for keyboard and narrow/wide checks. The results have not been recorded. |
| Record reproducible discrepancies and decide defect vs scope change | Not evidenced | No validation defect report or scope-change decision record was found. |
| Fix prioritized defects, run related regressions, and repeat build/tests/CI | Not evidenced | The test code is present, but this review did not run tests/build/CI and no completed regression log was found. |
| Criteria/evidence matrix | Partial | Acceptance criteria and test plan exist; the page's matrix/evidence result artifact does not. |
| Agreed case coverage and results | Partial | Case instructions exist. Executed outcome per case is missing. |
| Prioritized reproducible defects with verified regression | Not evidenced | No such defect records are tracked. |
| Build and automated checks with recorded result | Partial | README provides commands; current run results are absent. |
| Backend criteria-to-request/response/test mapping | Partial | API contract and API tests cover selected operations and errors; no complete criterion-by-criterion response matrix exists. |
| Backend boundary, validation, error, and contract compatibility checks | Partial | Validation and conflict behavior are represented in code/tests; transaction-boundary and full response compatibility results are not recorded. |
| Backend defect reproduced before fix and checked afterwards | Not evidenced | No before/after defect regression record was found. |
| Database empty rebuild, seed, relationships, duplicates, state/history, migration order | Partial | Migration runner and tests exist; README documents setup. Fresh rebuild, repeat, duplicate, and restart results remain unrecorded. |
| Frontend real responses, loading/success/empty/validation/conflict, recovery, keyboard, and responsive checks | Partial | UI states and UI tests exist; explicit run evidence for validation/conflict UX, keyboard, and small screens is absent. |
| QA plan, defect ticket, and validation matrix/equivalent | Partial | docs/qa/frontend-test-plan.md and docs/backlog/frontend-sqlite-integration.md exist. A dedicated defect ticket and validation matrix are missing. |
| QA normal/boundary/invalid/empty/error case execution and discrepancy decision | Partial | Instructions and some automated case coverage exist; no populated result/decision log exists. |
| QA defect state, steps, expected/observed results, evidence, and regression update | Not evidenced | No completed defect record with these fields was found. |
| Week 4 appointment examples | Deferred / not applicable | Appointment API, persistence, and UI examples are illustrations. There is no appointment system in this repository. |
| Week 4 exit gate | Partial | Acceptance and test instructions exist, but priority outcomes, regression results, and owners/next steps for unresolved limits are not consolidated. |

### Week 5 progress

**Overall: Not complete.** The product can be started using README instructions, and code/test/documentation artifacts exist. The demo script, handoff, clean-clone observation, final criterion evidence, and recorded CI outcome are missing.

| Page item | Status | Repository evidence and remaining work |
|---|---|---|
| Organize demo around user, need, objective, and built flow | Not evidenced | docs/delivery/demo.md does not exist. |
| Demonstrate a validated version using week 4 evidence and name a known limitation | Partial | The app and test plan exist and README names SSO/reviewer limits. No final validation evidence or demo script is recorded. |
| Start from a clean clone using README without help | Not evidenced | README has setup commands, but no clean-clone handoff result is recorded. |
| Close with known limits, lessons, and next project steps | Partial | README and project docs describe limits and next actions; a final delivery handoff is absent. |
| Demo script with problem, objective, journey, and criteria | Not evidenced | No docs/delivery/demo.md. |
| Cloneable repo with updated instructions | Partial | README contains setup instructions and Git has a clean tracked tree after the doc change aside from existing local-only material; an independent clone check has not been recorded. |
| Final evidence and status for priority criteria | Partial | Acceptance criteria and tests exist; no final pass/fail/pending evidence matrix exists. |
| Handoff and next steps | Partial | Requirements, backlog, and README contain open work; no docs/delivery/handoff.md consolidates the transfer. |
| Backend final routes, errors, contract, commands, checks, limits, and PR handoff | Partial | README and docs/api/contract.md are present, and API tests are in apps/api/src/tests/. No final PR handoff or current execution report exists. |
| Database from-empty migrations/seed, repeat operations, restart persistence, assumptions, limits, and results | Partial | Schema, migrations, seed, model, and setup commands exist. No clean-from-zero execution report or post-restart observations exist. |
| Frontend demo entry point, main-flow blockers, error/empty, labels, keyboard, small-screen, and limitations | Partial | Three API-connected screens, screen-flow doc, and a UI test exist. No documented demo entry point, accessibility/responsive result, or demo limitation list exists. |
| QA demo, plan, handoff, clean-clone checklist, evidence by criterion, and handoff findings | Partial | The frontend test plan exists. docs/delivery/demo.md and docs/delivery/handoff.md do not; no clean-clone or independent reviewer result is recorded. |
| Another person starts the app, completes a small task, and explains verification without oral help | Not evidenced | No handoff observation or participant record is tracked. |
| Record synthetic demo data, timing, confusing steps, evidence, defects, and CI result | Not evidenced | No demo record is present. |
| Week 5 appointment demo script and checklist | Deferred / not applicable | The ten-minute appointment agenda and its checklist are examples. If used, adapt the user story and criterion to Candidate Pipeline. |
| Week 5 exit gate | Partial | README and app provide a useful start, but a validated demo and independently verified handoff with criterion evidence are still missing. |

### Action-step audit for the four work focuses

This audit splits the role-guide instructions into their individual steps so each can be tracked independently. The source-page examples remain illustrative, as noted in the week tables above.

#### Week 1 role steps

| Focus and page step | Status | Evidence or gap |
|---|---|---|
| Backend 1 — Identify the operations needed for the selected flow | Done | Candidate operations are documented in docs/api/contract.md and implemented in apps/api/src/routes/candidate-pipeline.ts. |
| Backend 2 — Specify inputs, responses, validations, and errors using concrete examples | Done | docs/api/contract.md and shared Zod request/response schemas define the contract. |
| Backend 3 — Review the contract with Frontend, Data, and QA and assign rule ownership | Partial | Shared schemas, API implementation, data model, screen flow, and acceptance criteria align; a recorded cross-focus contract review is not present. |
| Database 1 — Derive entities from the flow and criteria, not future assumptions | Done | docs/data/model.md describes the current training-MVP entities and boundaries. |
| Database 2 — Specify identifiers, relationships, required fields, states, and constraints | Done | docs/data/model.md, apps/api/src/db/schema.ts, and the SQL migrations record these items. |
| Database 3 — Prepare a small, repeatable synthetic dataset for a normal and boundary case | Done | apps/api/src/db/seed.ts and docs/data/model.md define fabricated records and varied states. |
| Frontend 1 — Map each screen and the action that starts each step | Done | docs/product/screen-flow.md and the three screens in apps/web/pages/index/+Page.tsx. |
| Frontend 2 — Describe loading, result, empty, and error states for every screen | Done in implementation | The page renders loading, unavailable, empty, error, and refresh states. A complete screen-by-screen state map is not as explicit as the implementation. |
| Frontend 3 — Confirm contract names and shapes with Backend before inventing UI responses | Partial | Shared contracts and the connected API client are present; no recorded pre-implementation review or temporary-response decision is present. |
| QA 1 — Facilitate whole-team agreement on user, need, scope, and exclusions before tickets | Partial | The decisions are documented in the brief and requirements, but no tracked facilitation/approval record is included. |
| QA 2 — Express criteria as initial condition, action, and observable result | Done | docs/qa/acceptance.md uses Given/When/Then criteria. |
| QA 3 — Include boundary, invalid, and empty/error cases | Done in plans and code | Acceptance criteria, API tests, and docs/qa/frontend-test-plan.md cover invalid, conflict, empty, and failure cases. Their execution results remain open. |
| QA 4 — Confirm recoverable states with Frontend and agree on evidence and command | Partial | The UI and test plan include recovery actions and documented commands; an agreement record and actual result are not present. |

#### Week 2 role steps

| Focus and page step | Status | Evidence or gap |
|---|---|---|
| Backend 1 — Start from one prioritized operation and review its contract examples | Done | API operations and request/error contracts are present in docs/api/contract.md. |
| Backend 2 — Ask AI for a plan/test plan in the approved structure and review it before editing | Not evidenced | No plan or human plan-review record is tracked. |
| Backend 3 — Implement the smallest rule and cover normal plus error/invalid behavior | Partial | API and contract tests cover normal persistence plus invalid/conflict requests, but no fresh test result was recorded for this assessment. |
| Backend 4 — Link the criterion in the PR, explain the diff, and record checks actually run | Partial | PR merges are visible in Git history; criterion-specific PR text and executed command output were not available in the repository snapshot. |
| Database 1 — Confirm every field and rule comes from the agreed model and criteria | Done | docs/data/model.md and docs/qa/acceptance.md match the schema and route behavior. |
| Database 2 — Add a versioned migration and integrity rules without local manual changes | Done | apps/api/drizzle/0001–0003 and the migration runner are checked in. |
| Database 3 — Seed a small synthetic dataset with stable identifiers | Done | apps/api/src/db/seed.ts uses stable fabricated fixture identifiers. |
| Database 4 — Test migration from zero and document prepare/reset commands | Partial | The API tests create a temporary database and load migrations/seed; README documents setup. Neither was run during this review, and no reset-result record is present. |
| Frontend 1 — Build a small screen/interaction against the agreed contract | Done | apps/web/src/api.ts validates the shared response schemas and the screen calls the API. |
| Frontend 2 — Use only the shared fixture if the API is not ready and disclose pending integration | Done / not needed | The API exists and the live flow uses its responses; no temporary flow fixture remains. |
| Frontend 3 — Show loading, success, empty, and error with a next step | Done in implementation | Loading, empty, error, refresh, and mutation feedback states are implemented. |
| Frontend 4 — Review labels and keyboard navigation and include the check in the PR | Partial | Accessible names and native controls are present; an executed keyboard review and its PR result are not recorded. |
| QA 1 — Derive normal, invalid, and boundary cases before review | Partial | Tests and the manual plan cover normal and invalid behavior; a full criterion-linked boundary-case inventory is not recorded. |
| QA 2 — Place tests in the right layer and avoid needless duplication | Done | API and frontend test files exist in their corresponding workspaces. |
| QA 3 — For each PR, link criteria, review the diff, and run its documented check | Partial | Merged changes are visible, but per-PR criterion/review/check evidence is not recorded here. |
| QA 4 — Record observed outcomes, defects, and integration cases still open | Partial | docs/qa/frontend-test-plan.md lists manual checks and limitations, but no completed result/defect log is present. |

#### Week 3 role steps

| Focus and page step | Status | Evidence or gap |
|---|---|---|
| Backend 1 — Coordinate request, response, and error behavior with Frontend | Partial | docs/api/contract.md and apps/web/src/api.ts align, but no coordination/review log is tracked. |
| Backend 2 — Connect the route to business rules and real persistence, without temporary responses | Done | apps/api/src/routes/candidate-pipeline.ts reads and writes SQLite through the Drizzle schema. |
| Backend 3 — Run integrated synthetic cases and fix format, validation, or state differences | Partial | API/UI tests and synthetic seed support this; no fresh run or discrepancy record was produced in this review. |
| Database 1 — Apply migrations and synthetic data with shared documented commands | Partial | README documents the command and seed; this review did not execute it or record the team run. |
| Database 2 — Walk the full flow and inspect relationships, constraints, and saved states | Partial | API/UI tests assert several saved states and relationships; a recorded full-flow database inspection is absent. |
| Database 3 — Repeat the journey and confirm no duplicates or manual-data dependency | Partial | Stable IDs, migration/seed code, and conflict checks exist; repeat-run and no-duplicate results are not recorded. |
| Frontend 1 — Connect every action to the endpoint/fields and remove the temporary fixture | Done | The API client uses shared endpoints and schemas; application actions use persisted API responses. |
| Frontend 2 — Check real loading/result/empty/error responses and a next action | Partial | The UI implements those states and the manual plan describes checks; live execution evidence is absent. |
| Frontend 3 — Walk with Backend/Data and record contract differences instead of hiding them in UI | Partial | Contract validation is shared; an integration-difference log or explicit “none found” review is absent. |
| QA 1 — Prepare synthetic data and a known UI starting point | Done as an artifact | Deterministic seed, README setup, and test initialization define a starting point; independent manual preparation has not been observed. |
| QA 2 — Observe the full screen/API/persistence journey | Partial | The UI test routes requests through the API into temporary SQLite; its result was not run in this review, and there is no manual observation log. |
| QA 3 — Record failed steps, expected/observed results, affected layer, and reproduction evidence | Not evidenced | No week 3 integration blocker or cross-layer defect record is tracked. |
| QA 4 — Repeat the same case after a fix and confirm the integrated build | Not evidenced | No same-case retest or associated build-result record is present. |

#### Week 4 role steps

| Focus and page step | Status | Evidence or gap |
|---|---|---|
| Backend 1 — Link each API criterion to a request, expected response, and test | Partial | API contract and tests cover many behaviors; no complete acceptance-to-request/response matrix exists. |
| Backend 2 — Check transaction limits, validation, error codes, and response compatibility | Partial | Validation and error/conflict paths exist in code/tests; exhaustive transaction-boundary and compatibility results are not recorded. |
| Backend 3 — Record discrepancy cause and agree whether to fix or change contract | Not evidenced | No validation discrepancy or contract-change decision record was found. |
| Database 1 — Rebuild from zero and load seed to expose local dependencies | Partial | Migration/seed scripts and temporary-DB tests exist; no fresh execution report is recorded. |
| Database 2 — Check relationships, duplicates, states, and history after operations | Partial | Schema constraints and tests cover key relationships/history; complete repeated-flow results are missing. |
| Database 3 — Verify and document migration order | Done in repository | apps/api/src/db/migrate.ts applies ordered migration files; README and SQL files document the sequence. Execution evidence remains open. |
| Frontend 1 — Use real contract responses and confirm names/states/formats with Backend | Done in implementation | Shared Zod schemas validate API responses and the API client uses them. A separate live review is not recorded. |
| Frontend 2 — Check loading, success, empty, validation error, and conflict; preserve useful input | Partial | Loading, empty, and error feedback are implemented. The full validation/conflict recovery matrix and run results are not recorded. |
| Frontend 3 — Check labels, keyboard, and small-screen adaptation | Partial | Accessible labels and semantic controls exist; keyboard/small-screen checks were not executed or recorded. |
| QA 1 — Run applicable normal, boundary, invalid, empty, and error cases end to end | Partial | API/UI tests and manual cases exist; no completed run matrix exists. |
| QA 2 — Decide and record defect, missing rule, or scope change | Not evidenced | No discrepancy decision record is tracked. |
| QA 3 — Record initial state, steps, expected/observed result, and evidence | Not evidenced | No completed defect report with these fields was found. |
| QA 4 — After correction, repeat the case/regressions and update matrix evidence | Not evidenced | No defect-fix regression or updated validation matrix is present. |

#### Week 5 role steps

| Focus and page step | Status | Evidence or gap |
|---|---|---|
| Backend 1 — Confirm final routes, errors, contracts, and behavior agree | Partial | docs/api/contract.md describes the final contract; no final behavior-versus-contract review result is recorded. |
| Backend 2 — Document actual install/start/verify/rebuild commands from a clean clone | Partial | README documents these commands, but a clean-clone run has not been recorded. |
| Backend 3 — Close each PR with decision, checks, known limits, and next step | Not evidenced | No consolidated PR handoff records were found. |
| Database 1 — Apply all migrations and synthetic seed from an empty database | Partial | The command and implementation are documented; no clean-database run result is recorded. |
| Database 2 — Repeat primary operations and confirm persistence after app restart | Partial | Tests inspect persistence and UI reload behavior; a full application restart observation is not recorded. |
| Database 3 — Document model assumptions, fixture limits, and new-environment setup | Done | docs/data/model.md and README.md cover model rules, synthetic-data limits, setup, and the seed overwrite caveat. |
| Frontend 1 — Start from documented entry point and remove main-flow blockers | Partial | README and the app entry point exist; no independent walkthrough/blocker report is recorded. |
| Frontend 2 — Check error/empty states, labels, keyboard, and small-screen behavior | Partial | States and labels exist in code and some UI tests; complete keyboard/small-screen results are absent. |
| Frontend 3 — Put known visual/functional limitations in the handoff | Partial | README identifies major training limits; no delivery handoff document exists. |
| QA 1 — Agree demo order: user, need, flow, criterion, known limitation | Not evidenced | No demo script or team demo agreement is tracked. |
| QA 2 — Invite a person who did not implement the flow to clone and follow README | Not evidenced | No independent handoff session is recorded. |
| QA 3 — Observe startup, a small task, and explanation of verification | Not evidenced | No observation record is tracked. |
| QA 4 — Select synthetic demo data and record timing, confusing steps, evidence, defects, and CI | Not evidenced | No demo observation/CI record is present. |

## Recommended tracking order

The repository artifacts and local automated checks are now in place. Finish the remaining work in this order:

1. Rerun `bun run typecheck`, `bun run test`, and `bun run --filter @equipo10/web build` on the final branch state; record the actual result in `docs/qa/validation-matrix.md` and the PR.
2. Complete browser, saved-history, failure-recovery, keyboard, and narrow/wide layout checks; record observed results and any reproducible defect in `docs/qa/validation-matrix.md`.
3. Have a teammate who did not implement the app follow `docs/delivery/handoff.md` without oral help, then record findings in the handoff and demo observation logs.
4. Inspect the GitHub Actions result on the PR and add its link/result to the matrix.
5. Keep all training data fabricated. Resolve SSO, reviewer identity, access, retention, consent, and cross-department sharing with the HR/security policy owner before considering real data.
6. Do not backfill historical AI plan/review evidence from weeks 1–2; apply `skills/candidate-pipeline-workflow.md` to future work.
