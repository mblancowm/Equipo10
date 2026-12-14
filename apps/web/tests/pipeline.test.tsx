import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act, createElement } from 'react'

let directory: string
let sqlite: typeof import('../../api/src/db/database').sqlite
let root: import('react-dom/client').Root
let container: HTMLElement
let originalFetch: typeof fetch
let originalDatabasePath: string | undefined
let domWindow: Window

beforeAll(async () => {
  directory = mkdtempSync(join(tmpdir(), 'equipo10-web-test-'))
  originalDatabasePath = process.env.DATABASE_PATH
  process.env.DATABASE_PATH = join(directory, 'test.sqlite')
  await import('../../api/src/db/migrate')
  await import('../../api/src/db/seed')
  sqlite = (await import('../../api/src/db/database')).sqlite
  const api = (await import('../../api/src/index')).default
  originalFetch = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => api.fetch(new Request(input, init))) as typeof fetch

  domWindow = new Window({ url: 'http://localhost:5173/' })
  Object.assign(globalThis, { window: domWindow, document: domWindow.document, HTMLElement: domWindow.HTMLElement, Event: domWindow.Event, IS_REACT_ACT_ENVIRONMENT: true })
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: domWindow.navigator })
  const { createRoot } = await import('react-dom/client')
  const Page = (await import('../pages/index/+Page')).default
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => { root.render(createElement(Page)) })
})

afterAll(async () => {
  if (root) await act(async () => root.unmount())
  if (originalFetch) globalThis.fetch = originalFetch
  sqlite?.close()
  if (originalDatabasePath === undefined) delete process.env.DATABASE_PATH
  else process.env.DATABASE_PATH = originalDatabasePath
  if (directory) rmSync(directory, { recursive: true, force: true })
  domWindow?.happyDOM.abort()
})

async function settle() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)) })
}

function button(text: string, scope: ParentNode = document) {
  const found = Array.from(scope.querySelectorAll('button')).find((item) => item.textContent?.trim() === text)
  if (!found) throw new Error(`Button not found: ${text}`)
  return found
}

test('shows and searches for a synthetic candidate by name', async () => {
  await settle()
  await act(async () => button('Source profiles').click())
  expect(document.body.textContent).toContain('Javier G')
  const blockedRow = Array.from(document.querySelectorAll('tbody tr')).find((row) => row.textContent?.includes('candidate-sample-002'))
  expect(blockedRow?.querySelector('button')).toBeNull()
  expect(blockedRow?.textContent).toContain('Approval required')
  const search = document.querySelector<HTMLInputElement>('input[aria-label="Search source profiles"]')!
  const setValue = Object.getOwnPropertyDescriptor(domWindow.HTMLInputElement.prototype, 'value')!.set!
  await act(async () => { setValue.call(search, 'Javier G'); search.dispatchEvent(new domWindow.Event('input', { bubbles: true })) })
  expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
  expect(document.querySelector('tbody')?.textContent).toContain('candidate-sample-016')
  await act(async () => { setValue.call(search, ''); search.dispatchEvent(new domWindow.Event('input', { bubbles: true })) })
  await act(async () => button('Role pipeline').click())
})

test('renders compact role application cards with stage and outcome controls', async () => {
  await settle()
  const card = document.querySelector<HTMLElement>('.pipeline-cards .pipeline-card')
  expect(card).toBeTruthy()
  expect(card?.querySelector('select[aria-label^="Card stage for"]')).toBeTruthy()
  expect(card?.querySelector('select[aria-label^="Card outcome for"]')).toBeTruthy()
  expect(card?.textContent).toContain('Future-role review')
  expect(card?.textContent).toContain('Skills · unscored')
})

test('renders database records and saves a new application and stage through the UI', async () => {
  await settle()
  expect(document.body.textContent).toContain('16 applications')
  expect(document.body.textContent).toContain('candidate-sample-001')
  await act(async () => button('Source profiles').click())
  const selector = document.querySelector<HTMLSelectElement>('#profile-role-select')!
  await act(async () => { selector.value = '0'; selector.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
  const row = Array.from(document.querySelectorAll('tr')).find((item) => item.textContent?.includes('candidate-sample-015'))!
  const link = button('Link to role', row)
  expect(link.disabled).toBe(false)
  await act(async () => link.click())
  await settle()
  expect(document.body.textContent).toContain('Separate role application saved.')
  expect(document.body.textContent).toContain('17 applications')
  const newRow = Array.from(document.querySelectorAll('tr')).find((item) => item.textContent?.includes('candidate-sample-015'))!
  const stage = newRow.querySelector<HTMLSelectElement>('select[aria-label^="Stage for"]')!
  const applicationId = stage.getAttribute('aria-label')!.replace('Stage for ', '')
  await act(async () => { stage.value = 'Interview'; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
  await settle()
  expect(document.body.textContent).toContain('Stage and history saved.')
  const stored = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
  expect(stored.stage).toBe('Interview')
  expect(JSON.parse(stored.stage_history_json).map((entry: { stage: string }) => entry.stage)).toEqual(['Added to role', 'Interview'])

  await act(async () => root.unmount())
  const { createRoot } = await import('react-dom/client')
  const Page = (await import('../pages/index/+Page')).default
  root = createRoot(container)
  await act(async () => root.render(createElement(Page)))
  await settle()
  const restored = document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)
  expect(restored?.value).toBe('Interview')
})

test('records a training HR review through the UI', async () => {
  await act(async () => button('Reuse review').click())
  const card = Array.from(document.querySelectorAll('article')).find((item) => item.textContent?.includes('candidate-sample-002'))!
  const reviewer = card.querySelector<HTMLInputElement>('input[id^="reviewer-"]')!
  const setValue = Object.getOwnPropertyDescriptor(domWindow.HTMLInputElement.prototype, 'value')!.set!
  await act(async () => { setValue.call(reviewer, 'training-reviewer'); reviewer.dispatchEvent(new domWindow.Event('input', { bubbles: true })) })
  const approve = button('Approve future consideration', card)
  expect(approve.disabled).toBe(false)
  await act(async () => approve.click())
  await settle()
  expect(document.body.textContent).toContain('HR review decision saved.')
  const stored = sqlite.query('SELECT status, reviewer_id FROM future_role_reviews WHERE review_id = ?').get('reuse-review-sample-001') as { status: string; reviewer_id: string }
  expect(stored.status).toBe('Approved')
  expect(stored.reviewer_id).toBe('training-reviewer')
})

test('reports a lost API connection and reloads the saved value after reconnecting', async () => {
  await act(async () => button('Role pipeline').click())
  const stage = document.querySelector<HTMLSelectElement>('select[aria-label^="Stage for"]')!
  const label = stage.getAttribute('aria-label')!
  const previous = stage.value
  const apiFetch = globalThis.fetch
  globalThis.fetch = (() => Promise.reject(new Error('offline'))) as typeof fetch
  try {
    await act(async () => { stage.value = previous === 'Interview' ? 'Decision' : 'Interview'; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    expect(document.body.textContent).toContain('The change could not be confirmed')
    expect(document.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)?.disabled).toBe(true)
  } finally { globalThis.fetch = apiFetch }
  await act(async () => button('Refresh data').click())
  await settle()
  expect(document.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)?.value).toBe(previous)
})
