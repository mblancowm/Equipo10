import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type {
  CandidateProfileDetail,
  FutureRoleReviewWithContext,
  RoleApplicationWithCandidateProfile,
  RoleOptions,
  Stage,
  Outcome,
} from '@equipo10/contracts'
import {
  createApplication,
  decideReview,
  loadPipeline,
  requestReview,
  updateApplication,
  type PipelineData,
} from '../../src/api'
import { brand, BrandMark, Icon, type IconName } from '../../src/brand'
import '../../src/index.css'

type View = 'pipeline' | 'profiles' | 'reviews'
type ThemePreference = 'system' | 'light' | 'dark'
type RoleChoice = { role: string; department: string }
type Notice = { kind: 'success' | 'error'; message: string }
const themeStorageKey = 'candidate-pipeline-theme'
type StageChangeRequest = {
  applicationId: string
  candidateId: string
  role: string
  department: string
  currentStage: Stage
  nextStage: Stage
}

const views: { id: View; label: string; icon: IconName; subtitle: string }[] = [
  { id: 'pipeline', label: 'Role pipeline', icon: 'pipeline', subtitle: 'Track progress and outcomes for each role application.' },
  { id: 'profiles', label: 'Source profiles', icon: 'profiles', subtitle: 'Find a source profile and create a separate role application.' },
  { id: 'reviews', label: 'Reuse review', icon: 'reviews', subtitle: 'Record an HR decision for future opportunities.' },
]

function formatDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function isVisibleFocusTarget(element: HTMLSelectElement | null): element is HTMLSelectElement {
  if (!element?.isConnected || element.disabled) return false
  const view = element.ownerDocument.defaultView
  if (!view) return false
  for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
    const style = view.getComputedStyle(ancestor)
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false
  }
  return true
}

function Skills({ skills }: { skills?: string[] }) {
  return skills?.length
    ? <div className="skill-list">{skills.map((skill, index) => <span className="skill" key={`${skill}-${index}`}>{skill}</span>)}</div>
    : <span className="muted">Not provided</span>
}

function profileInitials(candidateId: string) {
  return candidateId.match(/(\d{1,2})$/)?.[1] ?? 'ID'
}

function ProfileIdentity({ candidateId, source }: { candidateId: string; source: string }) {
  return <div className="person-cell"><span className="avatar" aria-hidden="true">{profileInitials(candidateId)}</span><div><div className="person-name">{candidateId}</div><div className="person-sub">{source}</div></div></div>
}

function History({ events }: { events: RoleApplicationWithCandidateProfile['stageHistory'] }) {
  return <details className="history-details"><summary>View stage history ({events.length})</summary><ol>{events.map((event, index) => <li key={`${event.reachedAt}-${index}`}>{event.stage} <span className="muted">· {formatDate(event.reachedAt)}</span></li>)}</ol></details>
}

function PipelineApplicationCard({ app, stages, outcomes, disabled, onStage, onOutcome, onRequestReview, onViewReview }: {
  app: RoleApplicationWithCandidateProfile
  stages: Stage[]
  outcomes: Outcome[]
  disabled: boolean
  onStage: (application: RoleApplicationWithCandidateProfile, stage: Stage, trigger: HTMLSelectElement) => void
  onOutcome: (applicationId: string, outcome: Outcome | null) => void
  onRequestReview: (candidateId: string, applicationId: string) => void
  onViewReview: () => void
}) {
  return <article className="pipeline-card">
    <div className="pipeline-card-head">
      <div><ProfileIdentity candidateId={app.candidateId} source={app.candidateProfile.sourceChannel} /><div className="person-sub application-id">{app.applicationId}</div></div>
      <span className="pill gray">Role application</span>
    </div>
    <div className="pipeline-card-fields">
      <div className="pipeline-card-field"><span className="pipeline-card-label">Role / department</span><strong>{app.role}</strong><span className="muted">{app.department}</span></div>
      <div className="pipeline-card-field"><label className="pipeline-card-label" htmlFor={`card-stage-${app.applicationId}`}>Current stage</label><select id={`card-stage-${app.applicationId}`} className="stage-select" aria-label={`Card stage for ${app.applicationId}`} disabled={disabled} value={app.stage} onChange={(event) => onStage(app, event.target.value as Stage, event.currentTarget)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></div>
      <div className="pipeline-card-field"><span className="pipeline-card-label">Stage history</span><History events={app.stageHistory} /></div>
      <div className="pipeline-card-field"><label className="pipeline-card-label" htmlFor={`card-outcome-${app.applicationId}`}>Outcome</label><select id={`card-outcome-${app.applicationId}`} className="outcome-select" aria-label={`Card outcome for ${app.applicationId}`} disabled={disabled} value={app.outcome ?? ''} onChange={(event) => onOutcome(app.applicationId, (event.target.value || null) as Outcome | null)}><option value="">Not recorded</option>{outcomes.map((outcome) => <option key={outcome}>{outcome}</option>)}</select></div>
      <div className="pipeline-card-field"><span className="pipeline-card-label">Future-role review</span>{app.reuseReview ? <div className="pipeline-card-actions"><ReviewBadge status={app.reuseReview.status} eligible={app.reuseReviewEligible} /><button className="text-button" type="button" onClick={onViewReview}>View review</button></div> : app.reuseReviewEligible ? <button className="btn" type="button" disabled={disabled} onClick={() => onRequestReview(app.candidateId, app.applicationId)}>Request HR review</button> : <span className="muted">Not eligible</span>}</div>
      <div className="pipeline-card-field"><span className="pipeline-card-label">Skills · unscored</span><Skills skills={app.candidateProfile.skills} /></div>
      <div className="pipeline-card-field"><span className="pipeline-card-label">Last updated</span><span>{formatDate(app.updatedAt)}</span></div>
    </div>
  </article>
}

function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty"><strong>{title}</strong>{children}</div>
}

function RolePicker({ id, options, value, onChange, disabled }: {
  id: string
  options: RoleOptions['roles']
  value: RoleChoice
  onChange: (value: RoleChoice) => void
  disabled: boolean
}) {
  const [custom, setCustom] = useState(options.length === 0)
  const selected = options.findIndex((option) => option.role === value.role && option.department === value.department)
  return <div className="role-picker">
    <label htmlFor={`${id}-select`}>Role and department</label>
    <select id={`${id}-select`} className="select" disabled={disabled} value={custom ? 'custom' : selected < 0 ? '' : String(selected)} onChange={(event) => {
      if (event.target.value === 'custom') {
        setCustom(true)
        onChange({ role: '', department: '' })
      } else {
        setCustom(false)
        const option = options[Number(event.target.value)]
        onChange(option ?? { role: '', department: '' })
      }
    }}>
      <option value="" disabled>Choose a role</option>
      {options.map((option, index) => <option value={index} key={`${option.role}-${option.department}`}>{option.role} · {option.department}</option>)}
      <option value="custom">Enter another role and department</option>
    </select>
    {custom && <div className="custom-role"><label htmlFor={`${id}-role`}>Role<input id={`${id}-role`} className="field" value={value.role} disabled={disabled} onChange={(event) => onChange({ ...value, role: event.target.value })} /></label><label htmlFor={`${id}-department`}>Department<input id={`${id}-department`} className="field" value={value.department} disabled={disabled} onChange={(event) => onChange({ ...value, department: event.target.value })} /></label></div>}
  </div>
}

function ReviewBadge({ status, eligible }: { status: string; eligible?: boolean }) {
  const color = status === 'Approved' || status === 'HR approved' ? 'green' : status === 'Not approved' ? 'red' : status === 'Pending' || status === 'Review required' ? 'amber' : 'gray'
  return <span className={`pill ${color}`}>{status}{eligible === false ? ' · no longer eligible' : ''}</span>
}

function ReviewCard({ review, options, busy, onDecision, onCreate }: {
  review: FutureRoleReviewWithContext
  options: RoleOptions['roles']
  busy: boolean
  onDecision: (reviewId: string, status: 'Approved' | 'Not approved', reviewerId: string) => void
  onCreate: (candidateId: string, choice: RoleChoice) => void
}) {
  const [reviewer, setReviewer] = useState('')
  const [role, setRole] = useState<RoleChoice>({ role: '', department: '' })
  const app = review.triggeringApplication
  return <article className="card">
    <div className="card-head"><div><h3>{review.candidateProfile.candidateId}</h3><p className="person-sub">{review.candidateProfile.sourceChannel}</p></div><ReviewBadge status={review.status} eligible={review.currentlyEligible} /></div>
    <div className="detail-list"><div className="detail-row"><span className="detail-label">Qualifying application</span><span className="detail-value">{app.role} · {app.department}</span></div><div className="detail-row"><span className="detail-label">Outcome</span><span className="detail-value">{app.outcome ?? '—'}</span></div></div>
    <History events={app.stageHistory} />
    {review.status === 'Pending' && review.currentlyEligible && <div className="decision-form"><label htmlFor={`reviewer-${review.reviewId}`}>Training reviewer ID <span className="muted">(not verified)</span></label><input id={`reviewer-${review.reviewId}`} className="field" value={reviewer} disabled={busy} onChange={(event) => setReviewer(event.target.value)} placeholder="Enter reviewer ID" autoComplete="off" /><div className="card-actions"><button className="btn success" type="button" disabled={busy || !reviewer.trim()} onClick={() => onDecision(review.reviewId, 'Approved', reviewer.trim())}>Approve future consideration</button><button className="btn danger" type="button" disabled={busy || !reviewer.trim()} onClick={() => onDecision(review.reviewId, 'Not approved', reviewer.trim())}>Do not approve</button></div></div>}
    {review.status === 'Pending' && !review.currentlyEligible && <div className="notice amber">This application no longer meets the review conditions. The pending review is retained.</div>}
    {review.status !== 'Pending' && <div className="detail-list"><div className="detail-row"><span className="detail-label">Reviewed by</span><span className="detail-value">{review.reviewerId}</span></div><div className="detail-row"><span className="detail-label">Review date</span><span className="detail-value">{formatDate(review.reviewedAt)}</span></div></div>}
    {review.status === 'Approved' && review.currentlyEligible && <div className="future-role"><p className="muted">Create a separate application for a future role. Previous history stays in place.</p><RolePicker id={`future-${review.reviewId}`} options={options} value={role} onChange={setRole} disabled={busy} /><button className="btn primary" type="button" disabled={busy || !role.role.trim() || !role.department.trim()} onClick={() => onCreate(review.candidateId, role)}>Create separate application</button></div>}
  </article>
}

function profileReviewState(profile: CandidateProfileDetail) {
  const eligible = profile.applications.filter((app) => app.reuseReviewEligible)
  const approved = eligible.some((app) => app.reuseReview?.status === 'Approved')
  return { needsApproval: eligible.length > 0 && !approved, approved, hasHistory: profile.applications.length > 0 }
}

export default function Page() {
  const [view, setView] = useState<View>('pipeline')
  const [themePreference, setThemePreference] = useState<ThemePreference>('system')
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light')
  const [themeReady, setThemeReady] = useState(false)
  const [data, setData] = useState<PipelineData | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [stale, setStale] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [outcomeFilter, setOutcomeFilter] = useState('')
  const [profileQuery, setProfileQuery] = useState('')
  const [role, setRole] = useState<RoleChoice>({ role: '', department: '' })
  const [pendingStage, setPendingStage] = useState<StageChangeRequest | null>(null)
  const [stageSaveFailed, setStageSaveFailed] = useState(false)
  const stageTriggerRef = useRef<HTMLSelectElement | null>(null)
  const stageFocusFallbackRef = useRef<HTMLSelectElement | null>(null)
  const stageDialogRef = useRef<HTMLDivElement | null>(null)
  const stageCancelRef = useRef<HTMLButtonElement | null>(null)
  const stageRefreshRef = useRef<HTMLButtonElement | null>(null)
  const stageRetryRef = useRef<HTMLButtonElement | null>(null)
  const stageSavingRef = useRef(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = () => setSystemTheme(media.matches ? 'dark' : 'light')
    updateSystemTheme()
    media.addEventListener?.('change', updateSystemTheme)
    if (!media.addEventListener) media.addListener(updateSystemTheme)

    try {
      const saved = window.localStorage.getItem(themeStorageKey)
      if (saved === 'light' || saved === 'dark') {
        setThemePreference(saved)
        document.documentElement.setAttribute('data-theme', saved)
      } else {
        document.documentElement.removeAttribute('data-theme')
      }
    } catch {
      // The app still follows the system theme when storage is unavailable.
      document.documentElement.removeAttribute('data-theme')
    }
    setThemeReady(true)

    return () => {
      media.removeEventListener?.('change', updateSystemTheme)
      if (!media.removeEventListener) media.removeListener(updateSystemTheme)
    }
  }, [])

  useEffect(() => {
    if (!themeReady) return
    const root = document.documentElement
    if (themePreference === 'system') {
      root.removeAttribute('data-theme')
      try { window.localStorage.removeItem(themeStorageKey) } catch {}
      return
    }
    root.setAttribute('data-theme', themePreference)
    try { window.localStorage.setItem(themeStorageKey, themePreference) } catch {}
  }, [themePreference, themeReady])

  useEffect(() => {
    let active = true
    loadPipeline().then((result) => { if (active) { setData(result); setStale(false) } }).catch((error: unknown) => {
      if (active) { setStale(true); setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'Could not load the pipeline.' }) }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    function revealFocusedProfileControl() {
      const focused = document.activeElement
      if (!(focused instanceof HTMLElement) || !focused.closest('.profiles-table-box')) return
      focused.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }

    window.addEventListener('resize', revealFocusedProfileControl)
    return () => window.removeEventListener('resize', revealFocusedProfileControl)
  }, [])

  async function refresh() {
    setLoading(true)
    try {
      setData(await loadPipeline())
      setStale(false)
      setNotice(null)
    } catch (error) {
      setStale(true)
      setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'Could not refresh the pipeline.' })
    } finally { setLoading(false) }
  }

  async function save(action: () => Promise<unknown>, message: string) {
    setBusy(true)
    setNotice(null)
    let saved = false
    try {
      await action()
      saved = true
    } catch (error) {
      setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The change could not be confirmed.' })
    }
    try {
      setData(await loadPipeline())
      setStale(false)
      if (saved) setNotice({ kind: 'success', message })
    } catch {
      setStale(true)
      setNotice({ kind: 'error', message: saved ? 'The change was saved, but the latest data could not be loaded. Refresh before making another change.' : 'The change could not be confirmed and the latest data could not be loaded. Refresh before trying again.' })
    }
    setBusy(false)
    return saved
  }

  function navigateTo(nextView: View) {
    if (nextView === view) return
    setView(nextView)
    setNotice((currentNotice) => currentNotice?.kind === 'success' ? null : currentNotice)
  }

  async function addApplication(candidateId: string, choice: RoleChoice) {
    const saved = await save(() => createApplication({ candidateId, role: choice.role.trim(), department: choice.department.trim() }), 'Separate role application saved.')
    if (saved) setView('pipeline')
  }

  function requestStageChange(application: RoleApplicationWithCandidateProfile, nextStage: Stage, trigger: HTMLSelectElement) {
    if (nextStage === application.stage || pendingStage) return
    stageTriggerRef.current = trigger
    setStageSaveFailed(false)
    setPendingStage({
      applicationId: application.applicationId,
      candidateId: application.candidateId,
      role: application.role,
      department: application.department,
      currentStage: application.stage,
      nextStage,
    })
  }

  function closeStageDialog() {
    if (busy || stageSavingRef.current) return
    setStageSaveFailed(false)
    setPendingStage(null)
  }

  async function confirmStageChange() {
    if (!pendingStage || busy || stageSavingRef.current) return
    const persistedStage = data?.applications.find((app) => app.applicationId === pendingStage.applicationId)?.stage
    if (persistedStage === pendingStage.nextStage) {
      closeStageDialog()
      return
    }
    stageSavingRef.current = true
    setStageSaveFailed(false)
    try {
      const saved = await save(
        () => updateApplication(pendingStage.applicationId, { stage: pendingStage.nextStage }),
        'Stage and history saved.',
      )
      if (saved) setPendingStage(null)
      else setStageSaveFailed(true)
    } finally {
      stageSavingRef.current = false
    }
  }

  function handleStageDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeStageDialog()
      return
    }
    if (event.key !== 'Tab') return
    const dialog = stageDialogRef.current
    if (!dialog) return
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled])'))
    if (focusable.length === 0) {
      event.preventDefault()
      dialog.focus()
      return
    }
    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault()
      first.focus()
    }
  }

  const disabled = busy || loading || stale
  const current = views.find((item) => item.id === view)!
  const effectiveTheme = themePreference === 'system' ? systemTheme : themePreference
  const applications = data?.applications ?? []
  const search = query.trim().toLowerCase()
  const filteredApplications = applications.filter((app) => {
    const text = [app.candidateId, app.applicationId, app.candidateProfile.sourceChannel, app.role, app.department, ...(app.candidateProfile.skills ?? [])].join(' ').toLowerCase()
    return (!search || text.includes(search)) && (!roleFilter || app.role === roleFilter) && (!departmentFilter || app.department === departmentFilter) && (!stageFilter || app.stage === stageFilter) && (!outcomeFilter || app.outcome === outcomeFilter)
  })
  const profileSearch = profileQuery.trim().toLowerCase()
  const profiles = (data?.profiles ?? []).filter((profile) => !profileSearch || [profile.candidateId, profile.sourceChannel, ...(profile.skills ?? []), ...profile.applications.flatMap((app) => [app.role, app.department])].join(' ').toLowerCase().includes(profileSearch))
  const eligible = applications.filter((app) => app.reuseReviewEligible && !app.reuseReview)
  const roles = data?.options.roles ?? []
  const roleNames = [...new Set(roles.map((item) => item.role))]

  const pendingPersistedStage = pendingStage
    ? data?.applications.find((app) => app.applicationId === pendingStage.applicationId)?.stage ?? pendingStage.currentStage
    : null
  const stageAlreadyPersisted = pendingStage !== null && pendingPersistedStage === pendingStage.nextStage

  useEffect(() => {
    if (!pendingStage) {
      const trigger = stageTriggerRef.current
      if (isVisibleFocusTarget(trigger)) trigger.focus()
      else if (isVisibleFocusTarget(stageFocusFallbackRef.current)) stageFocusFallbackRef.current.focus()
      stageTriggerRef.current = null
      return
    }
    if (busy || loading) {
      stageDialogRef.current?.focus()
      return
    }
    if (stageSaveFailed) {
      if (stageAlreadyPersisted) stageCancelRef.current?.focus()
      else if (stale) stageRefreshRef.current?.focus()
      else stageRetryRef.current?.focus()
      return
    }
    stageCancelRef.current?.focus()
  }, [pendingStage, busy, loading, stageSaveFailed, stageAlreadyPersisted, stale])

  return <>
    <div className="shell" inert={pendingStage ? true : undefined} aria-hidden={pendingStage ? true : undefined}>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <BrandMark />
          <div><strong>{brand.name}</strong><small>{brand.tagline}</small></div>
        </div>
        <div className="sidebar-navigation">
          <div className="nav-label">Workspace</div>
          <nav className="side-nav" aria-label="Sections">
            {views.map((item) => <button key={item.id} type="button" className={view === item.id ? 'active' : ''} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigateTo(item.id)}><Icon name={item.icon} />{item.label}</button>)}
          </nav>
        </div>
        <div className="side-bottom"><strong><Icon name="shield" />Training workspace</strong><span>Fabricated records · source profiles are read-only</span></div>
      </aside>
      <main className="main">
        <header className="topline">
          <div className="crumb">HR workspace <span aria-hidden="true">/</span> {current.label}</div>
          <div className="header-actions">
            <div className="theme-controls">
              {themeReady ? <>
                <button className="theme-toggle" type="button" aria-label="Toggle light and dark theme" aria-pressed={effectiveTheme === 'dark'} onClick={() => setThemePreference(effectiveTheme === 'dark' ? 'light' : 'dark')}>
                  <Icon name={effectiveTheme === 'dark' ? 'moon' : 'sun'} />
                  <span>{effectiveTheme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
                  {themePreference === 'system' && <small>System</small>}
                </button>
                {themePreference !== 'system' && <button className="theme-system-button" type="button" onClick={() => setThemePreference('system')}>Use system</button>}
              </> : <button className="theme-toggle theme-toggle-loading" type="button" aria-label="Appearance preference loading" aria-busy="true" disabled>
                <Icon name="sun" />
                <span>Appearance</span>
                <small>Loading</small>
              </button>}
            </div>
            <span className="access"><span className="status-dot" aria-hidden="true" />Local training · SSO not connected</span>
          </div>
        </header>
        <div className="title-row">
          <div><div className="eyebrow">Candidate operations</div><h1>{current.label}</h1><p className="muted">{current.subtitle}</p></div>
          <span className="demo-pill"><Icon name="shield" />Synthetic training data</span>
        </div>
        <section className="workflow-summary" aria-label="Future-role review eligibility">
          <div className="workflow-summary-icon"><Icon name="info" /></div>
          <div><strong>Track a person's hiring history, one role at a time.</strong><p>Only an application that reached Screening passed and Final interview, with outcome Not selected, may be considered for a future role. A human HR decision is required before a separate application can be created.</p></div>
        </section>
        {notice && <div className={`feedback ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}><span>{notice.message}</span>{(stale || notice.kind === 'error') && <button className="btn" type="button" onClick={refresh} disabled={busy || loading}>Refresh data</button>}</div>}
        {loading && <div className="loading" role="status">Loading the latest pipeline data…</div>}
        {!loading && !data && <Empty title="Pipeline unavailable">Check that the API is running and the training database has been set up. Use Refresh data to try again.</Empty>}
        {data && <>
          {view === 'pipeline' && <section aria-labelledby="pipeline-heading">
            <div className="panel-head"><div><h2 id="pipeline-heading">Role applications</h2><p>One row per role process; stage history and outcome stay with that application.</p></div><span className="pill blue">{applications.length} applications</span></div>
            <div className="notice"><Icon name="info" /><div><strong>Source profiles stay read-only.</strong> Stage changes append a timestamped event. Outcomes are recorded separately.</div></div>
            <div className="filters"><input className="field" type="search" placeholder="Search ID, role, or skill" aria-label="Search applications" value={query} onChange={(event) => setQuery(event.target.value)} /><select className="select" aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="">All roles</option>{roleNames.map((name) => <option key={name}>{name}</option>)}</select><select className="select" aria-label="Filter by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">All departments</option>{data.options.departments.map((department) => <option key={department}>{department}</option>)}</select><select ref={stageFocusFallbackRef} className="select" aria-label="Filter by stage" value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}><option value="">All stages</option>{data.options.stages.map((stage) => <option key={stage}>{stage}</option>)}</select><select className="select" aria-label="Filter by outcome" value={outcomeFilter} onChange={(event) => setOutcomeFilter(event.target.value)}><option value="">All outcomes</option>{data.options.outcomes.map((outcome) => <option key={outcome}>{outcome}</option>)}</select></div>
            <div className="table-box pipeline-table"><table><thead><tr><th scope="col">Candidate ID</th><th scope="col">Role / department</th><th scope="col">Current stage / history</th><th scope="col">Outcome</th><th scope="col">Future-role review</th><th scope="col">Skills · unscored</th><th scope="col">Last updated</th></tr></thead><tbody>{filteredApplications.map((app) => <tr key={app.applicationId}><td><ProfileIdentity candidateId={app.candidateId} source={app.candidateProfile.sourceChannel} /><div className="person-sub application-id">{app.applicationId}</div></td><td>{app.role}<div className="person-sub">{app.department}</div></td><td><select className="stage-select" aria-label={`Stage for ${app.applicationId}`} disabled={disabled} value={app.stage} onChange={(event) => requestStageChange(app, event.target.value as Stage, event.currentTarget)}>{data.options.stages.map((stage) => <option key={stage}>{stage}</option>)}</select><History events={app.stageHistory} /></td><td><select className="outcome-select" aria-label={`Outcome for ${app.applicationId}`} disabled={disabled} value={app.outcome ?? ''} onChange={(event) => { const outcome = (event.target.value || null) as Outcome | null; void save(() => updateApplication(app.applicationId, { outcome }), 'Outcome saved.') }}><option value="">Not recorded</option>{data.options.outcomes.map((outcome) => <option key={outcome}>{outcome}</option>)}</select></td><td className="review-cell">{app.reuseReview ? <><ReviewBadge status={app.reuseReview.status} eligible={app.reuseReviewEligible} /><button className="text-button" type="button" onClick={() => navigateTo('reviews')}>View review</button></> : app.reuseReviewEligible ? <button className="btn" type="button" disabled={disabled} onClick={() => void save(() => requestReview(app.candidateId, app.applicationId), 'HR review requested.')}>Request HR review</button> : <span className="muted">Not eligible</span>}</td><td><Skills skills={app.candidateProfile.skills} /></td><td>{formatDate(app.updatedAt)}</td></tr>)}</tbody></table>{filteredApplications.length === 0 && <Empty title="No matching applications">Try changing the search or filters.</Empty>}</div>
            <div className="pipeline-cards">{filteredApplications.length ? filteredApplications.map((app) => <PipelineApplicationCard key={app.applicationId} app={app} stages={data.options.stages} outcomes={data.options.outcomes} disabled={disabled} onStage={requestStageChange} onOutcome={(applicationId, outcome) => void save(() => updateApplication(applicationId, { outcome }), 'Outcome saved.')} onRequestReview={(candidateId, applicationId) => void save(() => requestReview(candidateId, applicationId), 'HR review requested.')} onViewReview={() => navigateTo('reviews')} />) : <Empty title="No matching applications">Try changing the search or filters.</Empty>}</div>
          </section>}
          {view === 'profiles' && <section aria-labelledby="profiles-heading">
            <div className="panel-head"><div><h2 id="profiles-heading">Existing source profiles</h2><p>Browse source records and link one to a role.</p></div><span className="pill teal">Source-owned · read-only</span></div>
            <div className="notice"><Icon name="shield" /><div><strong>Profiles are read-only.</strong> Each link creates a separate role application. An eligible previous application requires an approved HR review first.</div></div>
            <div className="profiles-toolbar"><input className="field" type="search" aria-label="Search source profiles" placeholder="Search ID, source, or skill" value={profileQuery} onChange={(event) => setProfileQuery(event.target.value)} /><RolePicker id="profile-role" options={roles} value={role} onChange={setRole} disabled={disabled} /></div>
            <div className="table-box profiles-table-box"><table className="profiles-table"><thead><tr><th scope="col">Source profile ID</th><th scope="col">Source channel</th><th scope="col">Skills · unscored</th><th scope="col">Review status</th><th scope="col">Action</th></tr></thead><tbody>{profiles.map((profile) => { const state = profileReviewState(profile); return <tr key={profile.candidateId}><td><ProfileIdentity candidateId={profile.candidateId} source={profile.sourceChannel} /></td><td><span className="source-label">{profile.sourceChannel}</span></td><td><Skills skills={profile.skills} /></td><td>{state.approved ? <ReviewBadge status="HR approved" /> : state.needsApproval ? <ReviewBadge status="Review required" /> : <ReviewBadge status={state.hasHistory ? 'Prior application' : 'No prior application'} />}</td><td>{state.needsApproval ? <span className="action-hint">Approval required</span> : <button className="btn primary" type="button" disabled={disabled || !role.role.trim() || !role.department.trim()} onClick={() => void addApplication(profile.candidateId, role)}>Link to role</button>}</td></tr> })}</tbody></table></div>
            <div className="profile-cards">{profiles.map((profile) => { const state = profileReviewState(profile); return <article className="profile-card" key={profile.candidateId}>
              <div className="profile-card-head"><ProfileIdentity candidateId={profile.candidateId} source={profile.sourceChannel} />{state.approved ? <ReviewBadge status="HR approved" /> : state.needsApproval ? <ReviewBadge status="Review required" /> : <ReviewBadge status={state.hasHistory ? 'Prior application' : 'No prior application'} />}</div>
              <div className="profile-card-detail"><span>Source channel</span><strong>{profile.sourceChannel}</strong></div>
              <div className="profile-card-detail"><span>Skills · unscored</span><Skills skills={profile.skills} /></div>
              {state.needsApproval ? <div className="profile-card-action action-hint">Approval required before linking</div> : <button className="btn primary profile-card-action" type="button" disabled={disabled || !role.role.trim() || !role.department.trim()} onClick={() => void addApplication(profile.candidateId, role)}>Link to role</button>}
            </article>})}</div>
            {profiles.length === 0 && <Empty title="No matching profiles">Try another search.</Empty>}
          </section>}
          {view === 'reviews' && <section aria-labelledby="reviews-heading">
            <div className="panel-head"><div><h2 id="reviews-heading">HR future-role review</h2><p>Eligible applications become requests only after HR asks for a review.</p></div><span className="pill blue">{data.reviews.length} requested reviews</span></div>
            <div className="notice amber"><Icon name="alert" /><div><strong>Human decision only.</strong> The application must have reached Screening passed and Final interview, with outcome Not selected.</div></div>
            <h2 className="section-heading">Eligible applications · request review</h2>
            {eligible.length ? <div className="card-grid">{eligible.map((app) => <article className="card" key={app.applicationId}><div className="card-head"><div><h3>{app.candidateId}</h3><p className="person-sub">{app.candidateProfile.sourceChannel}</p></div><span className="pill blue">Eligible · no request yet</span></div><div className="detail-list"><div className="detail-row"><span className="detail-label">Qualifying application</span><span className="detail-value">{app.role} · {app.department}</span></div><div className="detail-row"><span className="detail-label">Outcome</span><span className="detail-value">{app.outcome}</span></div></div><History events={app.stageHistory} /><div className="card-actions"><button className="btn primary" type="button" disabled={disabled} onClick={() => void save(() => requestReview(app.candidateId, app.applicationId), 'HR review requested.')}>Request HR review</button></div></article>)}</div> : <Empty title="No eligible applications awaiting a request">Qualifying applications appear here when they are ready for HR review.</Empty>}
            <h2 className="section-heading">Requested reviews</h2>
            {data.reviews.length ? <div className="card-grid">{data.reviews.map((review) => <ReviewCard key={review.reviewId} review={review} options={roles} busy={disabled} onDecision={(reviewId, status, reviewerId) => void save(() => decideReview(reviewId, { status, reviewerId }), 'HR review decision saved.')} onCreate={(candidateId, choice) => void addApplication(candidateId, choice)} />)}</div> : <Empty title="No requested reviews">Requested reviews will appear here.</Empty>}
          </section>}
        </>}
        <footer className="prototype-note"><strong>Local training database</strong><span>Data is saved in SQLite. Source profiles remain read-only. Reviewer IDs are not authenticated; SSO and a connection to a recruiting source are not implemented.</span></footer>
      </main>
    </div>
  {pendingStage && typeof document !== 'undefined' && createPortal(
    <div className="stage-dialog-backdrop">
      <div className="stage-dialog" role="dialog" aria-modal="true" aria-labelledby="stage-dialog-title" aria-describedby="stage-dialog-description" tabIndex={-1} ref={stageDialogRef} onKeyDown={handleStageDialogKeyDown}>
        <p className="eyebrow">Confirm stage update</p>
        <h2 id="stage-dialog-title">Change application stage?</h2>
        <p id="stage-dialog-description">Confirming saves the new stage and appends one timestamped event to this role application's history.</p>
        <dl className="stage-dialog-details">
          <div><dt>Synthetic profile ID</dt><dd>{pendingStage.candidateId}</dd></div>
          <div><dt>Role</dt><dd>{pendingStage.role}</dd></div>
          <div><dt>Department</dt><dd>{pendingStage.department}</dd></div>
          <div><dt>Current stage</dt><dd>{pendingPersistedStage}</dd></div>
          <div><dt>New stage</dt><dd>{pendingStage.nextStage}</dd></div>
        </dl>
        {(busy || loading) && <p className="stage-dialog-status" role="status">{busy ? 'Saving stage change…' : 'Refreshing saved data…'}</p>}
        {stageSaveFailed && <div className="stage-dialog-error" role="alert">{stageAlreadyPersisted ? 'The latest saved data shows this stage change is already recorded. Close the dialog to continue.' : stale ? 'The save could not be confirmed and current data could not be loaded. Refresh the saved data before retrying.' : 'The save failed. The latest saved stage is shown; you can retry the change.'}</div>}
        <div className="stage-dialog-actions">
          {stageSaveFailed && stale && <button className="btn" type="button" disabled={busy || loading} ref={stageRefreshRef} onClick={() => void refresh()}>Refresh saved data</button>}
          <button className="btn" type="button" disabled={busy} ref={stageCancelRef} onClick={closeStageDialog}>{stageAlreadyPersisted && stageSaveFailed ? 'Close' : 'Cancel'}</button>
          {!stageAlreadyPersisted && <button className="btn primary" type="button" disabled={disabled} ref={stageRetryRef} onClick={() => void confirmStageChange()}>{stageSaveFailed ? 'Retry save' : 'Confirm stage change'}</button>}
        </div>
      </div>
    </div>,
    document.body,
  )}
  </>
}
