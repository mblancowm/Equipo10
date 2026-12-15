import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { candidateProfilesResponseSchema, roleApplicationResponseSchema } from '@equipo10/contracts'

let temporaryDirectory: string
let databasePath: string
let originalDatabasePath: string | undefined
let server: typeof import('../index').default
let sqlite: typeof import('../db/database').sqlite

beforeAll(async () => {
  temporaryDirectory = mkdtempSync(join(tmpdir(), 'equipo10-pipeline-test-'))
  databasePath = join(temporaryDirectory, 'test.sqlite')
  originalDatabasePath = process.env.DATABASE_PATH
  process.env.DATABASE_PATH = databasePath
  await import('../db/migrate')
  await import('../db/seed')
  sqlite = (await import('../db/database')).sqlite
  server = (await import('../index')).default
})

afterAll(() => {
  sqlite?.close()
  if (originalDatabasePath === undefined) delete process.env.DATABASE_PATH
  else process.env.DATABASE_PATH = originalDatabasePath
  if (temporaryDirectory) rmSync(temporaryDirectory, { recursive: true, force: true })
})

async function call(path: string, method = 'GET', body?: unknown) {
  const response = await server.fetch(new Request(`http://localhost:3001/api${path}`, {
    method,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  }))
  return { status: response.status, body: await response.json() }
}

test('loads the migrated synthetic profiles and rejects invalid requests', async () => {
  const response = await call('/candidate-profiles')
  expect(response.status).toBe(200)
  const profiles = candidateProfilesResponseSchema.parse(response.body).data
  expect(profiles).toHaveLength(16)
  expect(profiles.find((profile) => profile.candidateId === 'candidate-sample-015')?.applications).toEqual([])
  const profileWithoutName = profiles.find((profile) => profile.candidateId === 'candidate-sample-016')!
  expect(profileWithoutName).not.toHaveProperty('displayName')
  const profileColumns = sqlite.query('PRAGMA table_info(candidate_profiles)').all() as { name: string }[]
  expect(profileColumns.map((column) => column.name)).not.toContain('display_name')
  const search = await call('/candidate-profiles?q=candidate-sample-016')
  expect(candidateProfilesResponseSchema.parse(search.body).data.map((profile) => profile.candidateId)).toEqual(['candidate-sample-016'])
  expect((await call('/role-applications/application-sample-001', 'PATCH', { stage: 'Unknown stage' })).status).toBe(400)
  expect((await call('/candidate-profiles/candidate-sample-001/reuse-reviews', 'POST', { triggeringApplicationId: 'application-sample-001' })).status).toBe(409)

  const notSelectedWithoutFinalInterview = await call('/role-applications/application-sample-014')
  const ineligibleApplication = (notSelectedWithoutFinalInterview.body as { data: {
    outcome: string | null
    stageHistory: { stage: string }[]
    reuseReviewEligible: boolean
  } }).data
  expect(ineligibleApplication.outcome).toBe('Not selected')
  expect(ineligibleApplication.stageHistory.map((entry) => entry.stage)).toContain('Screening passed')
  expect(ineligibleApplication.stageHistory.map((entry) => entry.stage)).toContain('Interview')
  expect(ineligibleApplication.stageHistory.map((entry) => entry.stage)).not.toContain('Final interview')
  expect(ineligibleApplication.reuseReviewEligible).toBe(false)
  const reviewCountBeforeIneligibleRequest = (sqlite.query('SELECT COUNT(*) AS count FROM future_role_reviews').get() as { count: number }).count
  expect((await call('/candidate-profiles/candidate-sample-013/reuse-reviews', 'POST', {
    triggeringApplicationId: 'application-sample-014',
  })).status).toBe(409)
  expect((sqlite.query('SELECT COUNT(*) AS count FROM future_role_reviews').get() as { count: number }).count).toBe(reviewCountBeforeIneligibleRequest)

  expect((await call('/reuse-reviews/reuse-review-sample-001', 'PATCH', {
    status: 'Approved',
    reviewerId: null,
  })).status).toBe(400)
  expect((await call('/reuse-reviews/reuse-review-sample-001', 'PATCH', {
    status: 'Pending',
    reviewerId: 'qa-reviewer',
  })).status).toBe(400)

  const invalidReviewRows = [
    ['invalid-review-status', 'candidate-sample-013', 'application-sample-014', 'Invalid', null, null],
    ['pending-review-with-reviewer', 'candidate-sample-013', 'application-sample-014', 'Pending', 'qa-reviewer', null],
    ['cross-candidate-review', 'candidate-sample-015', 'application-sample-014', 'Pending', null, null],
  ] as const
  for (const row of invalidReviewRows) {
    expect(() => sqlite.query(
      'INSERT INTO future_role_reviews (review_id, candidate_id, triggering_application_id, status, reviewer_id, reviewed_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(...row)).toThrow()
  }

  const notApprovedApplication = (await call('/role-applications/application-sample-011')).body as { data: {
    outcome: string | null
    reuseReview: { status: string } | null
    reuseReviewEligible: boolean
  } }
  expect(notApprovedApplication.data.outcome).toBe('Not selected')
  expect(notApprovedApplication.data.reuseReview?.status).toBe('Not approved')
  expect(notApprovedApplication.data.reuseReviewEligible).toBe(true)
  const applicationCountBeforeNotApprovedLink = (sqlite.query('SELECT COUNT(*) AS count FROM role_applications').get() as { count: number }).count
  expect((await call('/role-applications', 'POST', {
    candidateId: 'candidate-sample-010',
    role: 'Training specialist',
    department: 'Operations',
  })).status).toBe(409)
  expect((sqlite.query('SELECT COUNT(*) AS count FROM role_applications').get() as { count: number }).count).toBe(applicationCountBeforeNotApprovedLink)

  expect((await call('/role-applications', 'POST', {
    candidateId: 'candidate-sample-missing',
    role: 'Training analyst',
    department: 'Training',
  })).status).toBe(404)

  const repoRoot = join(import.meta.dir, '../../../../')
  const repeatedSetup = Bun.spawn(
    ['bun', 'run', '--filter', '@equipo10/api', 'db:setup'],
    {
      cwd: repoRoot,
      env: { ...process.env, DATABASE_PATH: databasePath },
      stdout: 'pipe',
      stderr: 'pipe',
    },
  )
  expect(await repeatedSetup.exited).toBe(0)
  const counts = sqlite.query(
    'SELECT (SELECT COUNT(*) FROM candidate_profiles) AS profiles, (SELECT COUNT(*) FROM role_applications) AS applications, (SELECT COUNT(*) FROM future_role_reviews) AS reviews',
  ).get() as { profiles: number; applications: number; reviews: number }
  expect(counts).toEqual({ profiles: 16, applications: 16, reviews: 4 })
})

test('persists an application, independent stage and outcome, a human review, and a separate future application', async () => {
  const candidateId = 'candidate-sample-015'
  const original = await call(`/candidate-profiles/${candidateId}`)
  const created = await call('/role-applications', 'POST', { candidateId, role: 'Training analyst', department: 'Training' })
  expect(created.status).toBe(201)
  const initial = roleApplicationResponseSchema.parse(created.body).data
  expect(initial.stage).toBe('Added to role')
  expect(initial.outcome).toBeNull()
  expect(initial.stageHistory).toHaveLength(1)
  const profile = await call(`/candidate-profiles/${candidateId}`)
  expect((profile.body as { data: { sourceChannel: string } }).data.sourceChannel).toBe((original.body as { data: { sourceChannel: string } }).data.sourceChannel)

  const path = `/role-applications/${initial.applicationId}`
  expect((await call(path, 'PATCH', { stage: 'Screening passed' })).status).toBe(200)
  expect((await call(path, 'PATCH', { stage: 'Final interview' })).status).toBe(200)
  const outcome = await call(path, 'PATCH', { outcome: 'Not selected' })
  const updated = roleApplicationResponseSchema.parse(outcome.body).data
  expect(updated.stage).toBe('Final interview')
  expect(updated.outcome).toBe('Not selected')
  expect(updated.stageHistory.map((entry) => entry.stage)).toEqual(['Added to role', 'Screening passed', 'Final interview'])

  const reviewPath = `/candidate-profiles/${candidateId}/reuse-reviews`
  expect((await call('/candidate-profiles/candidate-sample-001/reuse-reviews', 'POST', {
    triggeringApplicationId: initial.applicationId,
  })).status).toBe(404)
  const requested = await call(reviewPath, 'POST', { triggeringApplicationId: initial.applicationId })
  expect(requested.status).toBe(201)
  const review = (requested.body as { data: { reviewId: string; status: string; reviewerId: string | null; reviewedAt: string | null } }).data
  expect(review.status).toBe('Pending')
  expect(review.reviewerId).toBeNull()
  expect(review.reviewedAt).toBeNull()
  expect((await call(reviewPath, 'POST', { triggeringApplicationId: initial.applicationId })).status).toBe(409)
  const future = { candidateId, role: 'Training specialist', department: 'Operations' }
  expect((await call('/role-applications', 'POST', future)).status).toBe(409)
  const decided = await call(`/reuse-reviews/${review.reviewId}`, 'PATCH', { status: 'Approved', reviewerId: 'training-reviewer' })
  expect(decided.status).toBe(200)
  expect((decided.body as { data: { reviewerId: string } }).data.reviewerId).toBe('training-reviewer')
  expect((await call(`/reuse-reviews/${review.reviewId}`, 'PATCH', { status: 'Not approved', reviewerId: 'training-reviewer' })).status).toBe(409)
  const next = await call('/role-applications', 'POST', future)
  expect(next.status).toBe(201)
  const newApplication = roleApplicationResponseSchema.parse(next.body).data
  expect(newApplication.applicationId).not.toBe(initial.applicationId)
  expect(newApplication.stage).toBe('Added to role')
  expect(roleApplicationResponseSchema.parse((await call(path)).body).data.stageHistory).toEqual(updated.stageHistory)

  const reopened = new Database(databasePath, { readonly: true })
  try {
    const row = reopened.query('SELECT outcome, stage_history_json FROM role_applications WHERE application_id = ?').get(initial.applicationId) as { outcome: string; stage_history_json: string }
    expect(row.outcome).toBe('Not selected')
    expect(JSON.parse(row.stage_history_json)).toEqual(updated.stageHistory)
  } finally { reopened.close() }
})
