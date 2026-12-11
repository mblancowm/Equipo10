import {
  candidateProfilesResponseSchema,
  createFutureRoleReviewRequestSchema,
  createRoleApplicationRequestSchema,
  futureRoleReviewResponseSchema,
  futureRoleReviewsResponseSchema,
  roleApplicationResponseSchema,
  roleApplicationsResponseSchema,
  roleOptionsResponseSchema,
  updateFutureRoleReviewRequestSchema,
  updateRoleApplicationRequestSchema,
} from '@equipo10/contracts'
import type {
  CandidateProfileDetail,
  CreateRoleApplicationRequest,
  FutureRoleReviewWithContext,
  RoleApplicationWithCandidateProfile,
  RoleOptions,
  UpdateFutureRoleReviewRequest,
  UpdateRoleApplicationRequest,
} from '@equipo10/contracts'

export type PipelineData = {
  profiles: CandidateProfileDetail[]
  applications: RoleApplicationWithCandidateProfile[]
  reviews: FutureRoleReviewWithContext[]
  options: RoleOptions
}

const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api').replace(/\/$/, '')

async function request<T>(path: string, schema: { parse(value: unknown): T }, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${apiBase}${path}`, init)
  } catch {
    throw new Error('Cannot reach the API. Check that it is running, then refresh the data.')
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new Error('The API returned an unreadable response. Refresh the data and try again.')
  }

  if (!response.ok) {
    const message = (body as { error?: { message?: unknown } })?.error?.message
    throw new Error(typeof message === 'string' ? message : `API request failed (${response.status}).`)
  }

  try {
    return schema.parse(body)
  } catch {
    throw new Error('The API returned data in an unexpected format. Check that the API and frontend are up to date.')
  }
}

function json(method: 'POST' | 'PATCH', body: unknown): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}

export async function loadPipeline(): Promise<PipelineData> {
  const [profiles, applications, reviews, options] = await Promise.all([
    request('/candidate-profiles', candidateProfilesResponseSchema),
    request('/role-applications', roleApplicationsResponseSchema),
    request('/reuse-reviews', futureRoleReviewsResponseSchema),
    request('/role-options', roleOptionsResponseSchema),
  ])
  return { profiles: profiles.data, applications: applications.data, reviews: reviews.data, options: options.data }
}

export async function createApplication(input: CreateRoleApplicationRequest) {
  return request('/role-applications', roleApplicationResponseSchema, json('POST', createRoleApplicationRequestSchema.parse(input)))
}

export async function updateApplication(applicationId: string, input: UpdateRoleApplicationRequest) {
  return request(`/role-applications/${encodeURIComponent(applicationId)}`, roleApplicationResponseSchema, json('PATCH', updateRoleApplicationRequestSchema.parse(input)))
}

export async function requestReview(candidateId: string, applicationId: string) {
  const body = createFutureRoleReviewRequestSchema.parse({ triggeringApplicationId: applicationId })
  return request(`/candidate-profiles/${encodeURIComponent(candidateId)}/reuse-reviews`, futureRoleReviewResponseSchema, json('POST', body))
}

export async function decideReview(reviewId: string, input: UpdateFutureRoleReviewRequest) {
  return request(`/reuse-reviews/${encodeURIComponent(reviewId)}`, futureRoleReviewResponseSchema, json('PATCH', updateFutureRoleReviewRequestSchema.parse(input)))
}
