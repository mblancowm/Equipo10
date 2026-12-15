import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let temporaryDirectory: string
let databasePath: string
let originalDatabasePath: string | undefined
let sqlite: typeof import('../db/database').sqlite
let server: typeof import('../index').default

beforeAll(async () => {
  temporaryDirectory = mkdtempSync(join(tmpdir(), 'equipo10-legacy-migration-test-'))
  databasePath = join(temporaryDirectory, 'legacy.sqlite')
  originalDatabasePath = process.env.DATABASE_PATH

  const legacyDatabase = new Database(databasePath)
  legacyDatabase.exec(readFileSync(join(import.meta.dir, '../../drizzle/0001_initial.sql'), 'utf8'))
  legacyDatabase.exec(`
    CREATE TABLE schema_migrations (
      filename TEXT PRIMARY KEY NOT NULL,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `)
  legacyDatabase.query('INSERT INTO schema_migrations (filename) VALUES (?)').run('0001_initial.sql')
  legacyDatabase.query('INSERT INTO candidate_profiles (candidate_id, source_channel, skills_json) VALUES (?, ?, ?)').run(
    'candidate-legacy-sample-001',
    'Synthetic alumni network',
    JSON.stringify(['SQL']),
  )
  legacyDatabase.query('INSERT INTO role_applications (application_id, candidate_id, role, stage, outcome, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    'application-legacy-sample-001',
    'candidate-legacy-sample-001',
    'Data analyst',
    'Initial screening',
    null,
    '2026-12-14T12:00:00.000Z',
  )
  for (const filename of ['0002_mvp_stage_history_and_reuse_reviews.sql', '0003_synthetic_profile_display_name.sql']) {
    legacyDatabase.exec(readFileSync(join(import.meta.dir, '../../drizzle', filename), 'utf8'))
    legacyDatabase.query('INSERT INTO schema_migrations (filename) VALUES (?)').run(filename)
  }
  legacyDatabase.query('UPDATE candidate_profiles SET display_name = ? WHERE candidate_id = ?').run(
    'Fabricated placeholder',
    'candidate-legacy-sample-001',
  )
  legacyDatabase.close()

  process.env.DATABASE_PATH = databasePath
  await import('../db/migrate')
  sqlite = (await import('../db/database')).sqlite
  server = (await import('../index')).default
})

afterAll(() => {
  sqlite?.close()
  if (originalDatabasePath === undefined) delete process.env.DATABASE_PATH
  else process.env.DATABASE_PATH = originalDatabasePath
  if (temporaryDirectory) rmSync(temporaryDirectory, { recursive: true, force: true })
})

test('migrates an existing application with a valid initial stage-history event', async () => {
  const response = await server.fetch(new Request('http://localhost:3001/api/role-applications/application-legacy-sample-001'))
  expect(response.status).toBe(200)
  const body = await response.json() as { data: {
    stage: string
    stageHistory: { stage: string; reachedAt: string }[]
  } }
  expect(body.data.stage).toBe('Initial screening')
  expect(body.data.stageHistory).toEqual([
    { stage: 'Initial screening', reachedAt: '2026-12-14T12:00:00.000Z' },
  ])
  const profileColumns = sqlite.query('PRAGMA table_info(candidate_profiles)').all() as { name: string }[]
  expect(profileColumns.map((column) => column.name)).not.toContain('display_name')
  const profileResponse = await server.fetch(new Request('http://localhost:3001/api/candidate-profiles/candidate-legacy-sample-001'))
  expect(profileResponse.status).toBe(200)
  const profileBody = await profileResponse.json() as { data: { candidateId: string; displayName?: string } }
  expect(profileBody.data).toEqual(expect.objectContaining({ candidateId: 'candidate-legacy-sample-001' }))
  expect(profileBody.data).not.toHaveProperty('displayName')
})
