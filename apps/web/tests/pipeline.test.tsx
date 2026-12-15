import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act, createElement } from 'react'
import { renderToString } from 'react-dom/server'

let directory: string
let sqlite: typeof import('../../api/src/db/database').sqlite
let root: import('react-dom/client').Root
let container: HTMLElement
let originalFetch: typeof fetch
let originalDatabasePath: string | undefined
let domWindow: Window
let systemPrefersDark = true
const systemThemeListeners = new Set<(event: MediaQueryListEvent) => void>()
let PageComponent: typeof import('../pages/index/+Page').default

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
  Object.defineProperty(domWindow, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      media: query,
      get matches() { return query === '(prefers-color-scheme: dark)' && systemPrefersDark },
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => { systemThemeListeners.add(listener) },
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => { systemThemeListeners.delete(listener) },
      addListener: (listener: (event: MediaQueryListEvent) => void) => { systemThemeListeners.add(listener) },
      removeListener: (listener: (event: MediaQueryListEvent) => void) => { systemThemeListeners.delete(listener) },
    }),
  })
  Object.assign(globalThis, { window: domWindow, document: domWindow.document, HTMLElement: domWindow.HTMLElement, Event: domWindow.Event, IS_REACT_ACT_ENVIRONMENT: true })
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: domWindow.navigator })
  const { createRoot } = await import('react-dom/client')
  const Page = (await import('../pages/index/+Page')).default
  PageComponent = Page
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

test('shows only synthetic profile IDs and searches by ID', async () => {
  await settle()
  await act(async () => button('Source profiles').click())
  expect(document.body.textContent).toContain('candidate-sample-016')
  const blockedRow = Array.from(document.querySelectorAll('tbody tr')).find((row) => row.textContent?.includes('candidate-sample-002'))
  expect(blockedRow?.querySelector('button')).toBeNull()
  expect(blockedRow?.textContent).toContain('Approval required')
  const search = document.querySelector<HTMLInputElement>('input[aria-label="Search source profiles"]')!
  const setValue = Object.getOwnPropertyDescriptor(domWindow.HTMLInputElement.prototype, 'value')!.set!
  await act(async () => { setValue.call(search, 'candidate-sample-016'); search.dispatchEvent(new domWindow.Event('input', { bubbles: true })) })
  expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
  expect(document.querySelector('tbody')?.textContent).toContain('candidate-sample-016')
  await act(async () => { setValue.call(search, ''); search.dispatchEvent(new domWindow.Event('input', { bubbles: true })) })
  await act(async () => button('Role pipeline').click())
})

test('removes environment banners while keeping action-specific safeguards visible', async () => {
  await settle()
  const bodyText = () => document.body.textContent ?? ''

  for (const environmentNotice of [
    'Synthetic training data',
    'Local training · SSO not connected',
    'Fabricated records · source profiles are read-only',
    'Local training workspace',
    'Training workspace',
    'Local training database',
  ]) {
    expect(bodyText()).not.toContain(environmentNotice)
  }
  expect(bodyText()).toContain('Stage changes add a timestamped event.')

  await act(async () => button('Source profiles').click())
  expect(bodyText()).toContain('Profiles are read-only.')
  expect(bodyText()).toContain('Linking creates a separate role application.')

  await act(async () => button('Reuse review').click())
  expect(bodyText()).toContain('Human decision only.')
  expect(bodyText()).toContain('identity not authenticated')
})

test('guards the source-profile breakpoint and focus-preserving layout fallbacks', () => {
  const stylesheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const profileRules = Array.from(stylesheet.matchAll(/@media\s*\(max-width:\s*(\d+)px\)\s*\{([\s\S]*?)\n\}/g)).find((match) => match[2].includes('.profiles-table-box'))
  const mobileRules = Array.from(stylesheet.matchAll(/@media\s*\(max-width:\s*(\d+)px\)\s*\{([\s\S]*?)\n\}/g)).find((match) => match[2].includes('.profiles-toolbar'))

  expect(profileRules?.[1]).toBe('1480')
  expect(profileRules?.[2]).toMatch(/\.profiles-table-box\s*\{\s*display:\s*none\s*;/)
  expect(profileRules?.[2]).toMatch(/\.profile-cards\s*\{\s*display:\s*grid\s*;/)
  expect(profileRules?.[2]).toMatch(/\.profiles-table-box:focus-within\s*\{\s*display:\s*block\s*;/)
  expect(profileRules?.[2]).toMatch(/\.profiles-table-box:focus-within\s*\+\s*\.profile-cards\s*\{\s*display:\s*none\s*;/)
  expect(mobileRules?.[1]).toBe('620')
  expect(mobileRules?.[2]).toMatch(/\.profiles-toolbar\s*>\s*\.field\s*\{\s*flex:\s*0 1 auto\s*;/)
  expect(stylesheet).toMatch(/\.profile-cards:focus-within\s*\{\s*display:\s*grid\s*;/)
  expect(stylesheet).toMatch(/\.profiles-table-box:has\(\+\s*\.profile-cards:focus-within\)\s*\{\s*display:\s*none\s*;/)
})

test('keeps all workspace sections visible in the mobile navigation grid', () => {
  const stylesheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const mobileRules = Array.from(stylesheet.matchAll(/@media\s*\(max-width:\s*(\d+)px\)\s*\{([\s\S]*?)\n\}/g)).find((match) => match[1] === '620')

  expect(stylesheet).toMatch(/html\s*\{\s*min-width:\s*min\(320px,\s*100%\);/)
  expect(mobileRules?.[2]).toMatch(/\.side-nav\s*\{[\s\S]*?display:\s*grid;[\s\S]*?grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);[\s\S]*?overflow:\s*visible;/)
  expect(mobileRules?.[2]).toMatch(/\.side-nav button\s*\{[\s\S]*?flex-direction:\s*column;[\s\S]*?width:\s*100%;[\s\S]*?min-width:\s*0;[\s\S]*?min-height:\s*72px;/)
  expect(mobileRules?.[2]).toMatch(/\.side-nav button:focus-visible\s*\{[\s\S]*?outline:\s*3px solid var\(--focus\);/)
})

test('gives pipeline outcome labels room in the wide table', () => {
  const stylesheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')

  expect(stylesheet).toMatch(/\.pipeline-table \.outcome-select\s*\{\s*font-size:\s*14px;\s*padding-right:\s*20px;/)
})

test('scrolls a focused source-profile table action into view after resize', async () => {
  await settle()
  await act(async () => button('Source profiles').click())
  const roleSelect = document.querySelector<HTMLSelectElement>('#profile-role-select')!
  await act(async () => { roleSelect.value = '0'; roleSelect.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
  const table = document.querySelector('.profiles-table-box')!
  const action = button('Link to role', table)
  const originalScrollIntoView = action.scrollIntoView
  let options: ScrollIntoViewOptions | undefined
  action.scrollIntoView = (value) => { options = value }

  try {
    await act(async () => {
      action.focus()
      expect(document.activeElement === action).toBe(true)
      domWindow.dispatchEvent(new domWindow.Event('resize'))
    })
    expect(document.activeElement === action).toBe(true)
    expect(options).toEqual({ block: 'nearest', inline: 'nearest' })
  } finally {
    action.scrollIntoView = originalScrollIntoView
    await act(async () => button('Role pipeline').click())
  }
})

test('renders compact role application cards with stage and outcome controls', async () => {
  await settle()
  const card = document.querySelector<HTMLElement>('.pipeline-cards .pipeline-card')
  expect(card).toBeTruthy()
  const stage = card?.querySelector<HTMLSelectElement>('select[aria-label^="Card stage for"]')
  expect(stage).toBeTruthy()
  expect(card?.querySelector('select[aria-label^="Card outcome for"]')).toBeTruthy()
  expect(card?.textContent).toContain('Future-role review')
  expect(card?.textContent).toContain('Skills · unscored')

  const applicationId = stage!.getAttribute('aria-label')!.replace('Card stage for ', '')
  const previous = stage!.value
  const next = Array.from(stage!.options).map((option) => option.value).find((value) => value !== previous)!
  const application = sqlite.query('SELECT candidate_id, role, department FROM role_applications WHERE application_id = ?').get(applicationId) as { candidate_id: string; role: string; department: string }
  const before = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
  const originalFetch = globalThis.fetch
  let stagePatchCalls = 0
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).includes('/role-applications/')) stagePatchCalls += 1
    return originalFetch(input, init)
  }) as typeof fetch
  try {
    stage!.focus()
    await act(async () => { stage!.value = next; stage!.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.textContent).toContain(application.candidate_id)
    expect(dialog.textContent).toContain(application.role)
    expect(dialog.textContent).toContain(application.department)
    expect(dialog.textContent).toContain(previous)
    expect(dialog.textContent).toContain(next)
    expect(stage!.value).toBe(previous)
    expect(document.activeElement).toBe(button('Cancel', dialog))

    const cancel = button('Cancel', dialog)
    const confirm = button('Confirm stage change', dialog)
    await act(async () => cancel.dispatchEvent(new domWindow.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true })))
    expect(document.activeElement).toBe(confirm)
    await act(async () => confirm.dispatchEvent(new domWindow.KeyboardEvent('keydown', { key: 'Tab', bubbles: true })))
    expect(document.activeElement).toBe(cancel)
    await act(async () => cancel.click())
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(stage!.value).toBe(previous)
    expect(document.activeElement).toBe(stage)
    expect(stagePatchCalls).toBe(0)

    await act(async () => { stage!.value = next; stage!.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const escapeDialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    await act(async () => escapeDialog.dispatchEvent(new domWindow.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(stage!.value).toBe(previous)
    expect(document.activeElement).toBe(stage)
    expect(stagePatchCalls).toBe(0)
    const after = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
    expect(after.stage_history_json).toBe(before.stage_history_json)

    await act(async () => { stage!.value = next; stage!.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const confirmDialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    await act(async () => button('Confirm stage change', confirmDialog).click())
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(stagePatchCalls).toBe(1)
    const confirmed = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
    expect(confirmed.stage).toBe(next)
    const confirmedHistory = JSON.parse(confirmed.stage_history_json) as { stage: string; reachedAt: string }[]
    expect(confirmedHistory).toHaveLength((JSON.parse(before.stage_history_json) as unknown[]).length + 1)
    expect(confirmedHistory.at(-1)?.stage).toBe(next)
    expect(Number.isNaN(Date.parse(confirmedHistory.at(-1)!.reachedAt))).toBe(false)
  } finally { globalThis.fetch = originalFetch }
})

test('returns focus to the stage filter when a confirmed change removes the filtered application', async () => {
  await settle()
  const applicationId = 'application-sample-016'
  const stage = document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)!
  const previous = stage.value
  const next = Array.from(stage.options).map((option) => option.value).find((value) => value !== previous)!
  const filter = document.querySelector<HTMLSelectElement>('select[aria-label="Filter by stage"]')!
  const initial = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
  const originalFetch = globalThis.fetch
  let stagePatchCalls = 0
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).endsWith(`/role-applications/${applicationId}`)) stagePatchCalls += 1
    return originalFetch(input, init)
  }) as typeof fetch
  try {
    await act(async () => { filter.value = previous; filter.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const filteredStage = document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)!
    filteredStage.focus()
    await act(async () => { filteredStage.value = next; filteredStage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    await act(async () => button('Confirm stage change', dialog).click())
    await settle()

    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.querySelector(`select[aria-label="Stage for ${applicationId}"]`)).toBeNull()
    expect(filter.isConnected).toBe(true)
    expect(document.activeElement).toBe(filter)
    expect(stagePatchCalls).toBe(1)
    const stored = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
    expect(stored.stage).toBe(next)
    const history = JSON.parse(stored.stage_history_json) as { stage: string }[]
    expect(history).toHaveLength((JSON.parse(initial.stage_history_json) as unknown[]).length + 1)
    expect(history.at(-1)?.stage).toBe(next)
  } finally {
    globalThis.fetch = originalFetch
    await act(async () => { filter.value = ''; filter.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
  }
})

test('returns focus to the stage filter when a responsive layout hides the original trigger', async () => {
  await settle()
  const applicationId = 'application-sample-016'
  const stage = document.querySelector<HTMLSelectElement>(`select[aria-label="Card stage for ${applicationId}"]`)!
  const cards = stage.closest<HTMLElement>('.pipeline-cards')!
  const filter = document.querySelector<HTMLSelectElement>('select[aria-label="Filter by stage"]')!
  const next = Array.from(stage.options).map((option) => option.value).find((value) => value !== stage.value)!
  const originalFetch = globalThis.fetch
  let stagePatchCalls = 0
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).endsWith(`/role-applications/${applicationId}`)) stagePatchCalls += 1
    return originalFetch(input, init)
  }) as typeof fetch
  try {
    await act(async () => { filter.value = ''; filter.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    stage.focus()
    await act(async () => { stage.value = next; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    cards.style.display = 'none'
    await act(async () => button('Confirm stage change', dialog).click())
    await settle()

    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(stage.isConnected).toBe(true)
    expect(cards.style.display).toBe('none')
    expect(document.activeElement).toBe(filter)
    expect(stagePatchCalls).toBe(1)
  } finally {
    globalThis.fetch = originalFetch
    cards.style.removeProperty('display')
    await act(async () => { filter.value = ''; filter.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
  }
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
  const newApplication = sqlite.query('SELECT candidate_id, role, department FROM role_applications WHERE application_id = ?').get(applicationId) as { candidate_id: string; role: string; department: string }
  const previous = stage.value
  await act(async () => { stage.value = 'Interview'; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
  await settle()
  const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
  expect(dialog.textContent).toContain(newApplication.candidate_id)
  expect(dialog.textContent).toContain(newApplication.role)
  expect(dialog.textContent).toContain(newApplication.department)
  expect(dialog.textContent).toContain(previous)
  expect(dialog.textContent).toContain('Interview')
  expect(stage.value).toBe(previous)
  const unchanged = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
  expect(unchanged.stage).toBe(previous)
  expect(JSON.parse(unchanged.stage_history_json)).toHaveLength(1)
  const apiFetch = globalThis.fetch
  let stagePatchCalls = 0
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).includes('/role-applications/')) stagePatchCalls += 1
    return apiFetch(input, init)
  }) as typeof fetch
  try {
    const confirm = button('Confirm stage change', dialog)
    await act(async () => { confirm.click(); confirm.click() })
    await settle()
  } finally { globalThis.fetch = apiFetch }
  expect(stagePatchCalls).toBe(1)
  expect(document.body.textContent).toContain('Stage and history saved.')
  const stored = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
  expect(stored.stage).toBe('Interview')
  expect(JSON.parse(stored.stage_history_json).map((entry: { stage: string }) => entry.stage)).toEqual(['Added to role', 'Interview'])

  await act(async () => button('Source profiles').click())
  expect(document.body.textContent).not.toContain('Stage and history saved.')
  await act(async () => button('Role pipeline').click())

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
  const next = Array.from(stage.options).map((option) => option.value).find((value) => value !== previous)!
  const applicationId = label.replace('Stage for ', '')
  const initial = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
  const apiFetch = globalThis.fetch
  let rejectPendingPatch: (() => void) | undefined
  let rejectPendingGets: (() => void)[] = []
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).includes(`/role-applications/${applicationId}`)) {
      return new Promise<Response>((_resolve, reject) => { rejectPendingPatch = () => reject(new Error('offline')) })
    }
    return new Promise<Response>((_resolve, reject) => { rejectPendingGets.push(() => reject(new Error('offline'))) })
  }) as typeof fetch
  try {
    await act(async () => { stage.value = next; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(dialog.textContent).toContain(next)
    expect(stage.value).toBe(previous)
    await act(async () => button('Confirm stage change', dialog).click())
    await settle()
    expect(dialog.textContent).toContain('Saving stage change…')
    expect(document.activeElement).toBe(dialog)
    rejectPendingPatch?.()
    await settle()
    const rejectLoadRequests = () => {
      const requests = rejectPendingGets
      rejectPendingGets = []
      requests.forEach((reject) => reject())
    }
    await act(async () => { rejectLoadRequests() })
    await settle()
    expect(document.body.textContent).toContain('The change could not be confirmed')
    const failedDialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(failedDialog.textContent).toContain('Refresh saved data')
    expect(failedDialog.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).toBe(button('Refresh saved data', failedDialog))
    expect((sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }).stage_history_json).toBe(initial.stage_history_json)
    await act(async () => button('Refresh saved data', failedDialog).click())
    await settle()
    expect(failedDialog.textContent).toContain('Refreshing saved data…')
    expect(document.activeElement).toBe(failedDialog)
    await act(async () => { rejectLoadRequests() })
    await settle()
    expect(document.activeElement).toBe(button('Refresh saved data', failedDialog))
  } finally { globalThis.fetch = apiFetch }
  await act(async () => button('Refresh saved data', document.querySelector('[role="dialog"]')!).click())
  await settle()
  expect(document.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)?.value).toBe(previous)
  const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
  expect(document.activeElement).toBe(button('Retry save', dialog))
  await act(async () => button('Retry save', dialog).click())
  await settle()
  const saved = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
  expect(saved.stage).toBe(next)
  const history = JSON.parse(saved.stage_history_json) as { stage: string }[]
  expect(history).toHaveLength((JSON.parse(initial.stage_history_json) as unknown[]).length + 1)
  expect(history.at(-1)?.stage).toBe(next)
  expect(document.querySelector('[role="dialog"]')).toBeNull()
})

test('returns focus to the stage filter when a stale stage dialog is canceled', async () => {
  await settle()
  await act(async () => button('Role pipeline').click())
  const applicationId = 'application-sample-016'
  const stage = document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)!
  const filter = document.querySelector<HTMLSelectElement>('select[aria-label="Filter by stage"]')!
  const previous = stage.value
  const next = Array.from(stage.options).map((option) => option.value).find((value) => value !== previous)!
  const initial = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
  const apiFetch = globalThis.fetch
  let rejectPendingPatch: (() => void) | undefined
  let rejectPendingGets: (() => void)[] = []
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PATCH' && String(input).includes(`/role-applications/${applicationId}`)) {
      return new Promise<Response>((_resolve, reject) => { rejectPendingPatch = () => reject(new Error('offline')) })
    }
    return new Promise<Response>((_resolve, reject) => { rejectPendingGets.push(() => reject(new Error('offline'))) })
  }) as typeof fetch
  try {
    await act(async () => { stage.value = next; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    await act(async () => button('Confirm stage change', dialog).click())
    await settle()
    rejectPendingPatch?.()
    await settle()
    const requests = rejectPendingGets
    rejectPendingGets = []
    await act(async () => requests.forEach((reject) => reject()))
    await settle()
    const failedDialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(failedDialog.textContent).toContain('Refresh saved data')
    expect(stage.disabled).toBe(true)
    await act(async () => button('Cancel', failedDialog).click())
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(filter)
    const stored = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
    expect(stored.stage).toBe(previous)
    expect(stored.stage_history_json).toBe(initial.stage_history_json)
  } finally { globalThis.fetch = apiFetch }
  await act(async () => button('Refresh data').click())
  await settle()
  expect(document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)?.disabled).toBe(false)
})

test('does not offer a retry when the PATCH commits but its response is lost', async () => {
  await act(async () => button('Role pipeline').click())
  const applicationId = 'application-sample-001'
  const stage = document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)!
  const previous = stage.value
  const next = Array.from(stage.options).map((option) => option.value).find((value) => value !== previous)!
  const initial = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
  const originalFetch = globalThis.fetch
  let patchCalls = 0
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const isTargetPatch = init?.method === 'PATCH' && String(input).endsWith(`/role-applications/${applicationId}`)
    if (!isTargetPatch) return originalFetch(input, init)
    patchCalls += 1
    return originalFetch(input, init).then(() => { throw new Error('response lost after commit') })
  }) as typeof fetch
  try {
    await act(async () => { stage.value = next; stage.dispatchEvent(new domWindow.Event('change', { bubbles: true })) })
    await settle()
    const stageDialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    await act(async () => button('Confirm stage change', stageDialog).click())
    await settle()

    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(dialog.textContent).toContain('already recorded')
    expect(button('Close', dialog)).toBeTruthy()
    expect(Array.from(dialog.querySelectorAll('button')).some((item) => item.textContent?.includes('Retry'))).toBe(false)
    expect(document.querySelector<HTMLSelectElement>(`select[aria-label="Stage for ${applicationId}"]`)?.value).toBe(next)
    const committed = sqlite.query('SELECT stage, stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage: string; stage_history_json: string }
    expect(committed.stage).toBe(next)
    const committedHistory = JSON.parse(committed.stage_history_json) as { stage: string; reachedAt: string }[]
    expect(committedHistory).toHaveLength((JSON.parse(initial.stage_history_json) as unknown[]).length + 1)
    expect(committedHistory.at(-1)?.stage).toBe(next)
    expect(Number.isNaN(Date.parse(committedHistory.at(-1)!.reachedAt))).toBe(false)
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).toBe(button('Close', dialog))

    await act(async () => button('Close', dialog).click())
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(patchCalls).toBe(1)
    const afterClose = sqlite.query('SELECT stage_history_json FROM role_applications WHERE application_id = ?').get(applicationId) as { stage_history_json: string }
    expect(afterClose.stage_history_json).toBe(committed.stage_history_json)
  } finally { globalThis.fetch = originalFetch }
})

test('uses the system theme by default, persists a manual toggle, and can return to system', async () => {
  await settle()
  let toggle = document.querySelector<HTMLButtonElement>('button[aria-label="Toggle light and dark theme"]')!

  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(toggle.textContent).toContain('Dark mode')
  expect(toggle.textContent).toContain('System')
  expect(document.documentElement.getAttribute('data-theme')).toBeNull()

  await act(async () => toggle.click())
  await settle()
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  expect(domWindow.localStorage.getItem('candidate-pipeline-theme')).toBe('light')

  await act(async () => root.unmount())
  const { createRoot } = await import('react-dom/client')
  root = createRoot(container)
  await act(async () => root.render(createElement(PageComponent)))
  await settle()
  toggle = document.querySelector<HTMLButtonElement>('button[aria-label="Toggle light and dark theme"]')!
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(toggle.textContent).toContain('Light mode')
  expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  expect(domWindow.localStorage.getItem('candidate-pipeline-theme')).toBe('light')

  await act(async () => button('Use system').click())
  await settle()
  expect(document.documentElement.getAttribute('data-theme')).toBeNull()
  expect(domWindow.localStorage.getItem('candidate-pipeline-theme')).toBeNull()

  systemPrefersDark = false
  await act(async () => systemThemeListeners.forEach((listener) => listener({ matches: false } as MediaQueryListEvent)))
  await settle()
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(toggle.textContent).toContain('Light mode')
  expect(toggle.textContent).toContain('System')

  await act(async () => toggle.click())
  await settle()
  expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  expect(domWindow.localStorage.getItem('candidate-pipeline-theme')).toBe('dark')
  await act(async () => button('Use system').click())
  await settle()
  expect(document.documentElement.getAttribute('data-theme')).toBeNull()
  expect(domWindow.localStorage.getItem('candidate-pipeline-theme')).toBeNull()
})

test('scopes system dark colors to the unoverridden theme and supports manual dark colors', () => {
  const stylesheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')

  expect(stylesheet).toMatch(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root:not\(\[data-theme\]\)/)
  expect(stylesheet).toMatch(/:root\[data-theme="dark"\]\s*\{\s*color-scheme:\s*dark;/)
})

test('keeps the appearance control neutral until the system and saved preferences are resolved', () => {
  const html = renderToString(createElement(PageComponent))

  expect(html).toContain('aria-label="Appearance preference loading"')
  expect(html).toContain('aria-busy="true"')
  expect(html).toContain('Appearance')
  expect(html).not.toContain('aria-pressed=')
  expect(html).not.toContain('Toggle light and dark theme')
})
