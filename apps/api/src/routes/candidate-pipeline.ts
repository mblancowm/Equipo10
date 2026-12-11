import { and, eq } from 'drizzle-orm'
import { Hono, type Context } from 'hono'
import {
  candidateProfileDetailSchema,
  candidateProfileParamsSchema,
  candidateProfileResponseSchema,
  candidateProfileSchema,
  candidateProfilesQuerySchema,
  candidateProfilesResponseSchema,
  createFutureRoleReviewRequestSchema,
  createRoleApplicationRequestSchema,
  futureRoleReviewResponseSchema,
  futureRoleReviewSchema,
  futureRoleReviewsResponseSchema,
  roleApplicationResponseSchema,
  roleApplicationSchema,
  roleApplicationsQuerySchema,
  roleApplicationsResponseSchema,
  roleOptionsResponseSchema,
  reuseReviewStatusSchema,
  reuseReviewsQuerySchema,
  stageSchema,
  outcomeSchema,
  updateFutureRoleReviewParamsSchema,
  updateFutureRoleReviewRequestSchema,
  updateRoleApplicationParamsSchema,
  updateRoleApplicationRequestSchema,
} from '@equipo10/contracts'
import type {
  CandidateProfile,
  CandidateProfileDetail,
  FutureRoleReview,
  FutureRoleReviewWithContext,
  RoleApplication,
  RoleApplicationWithCandidateProfile,
} from '@equipo10/contracts'
import { db } from '../db/database'
import {
  candidateProfiles,
  futureRoleReviews,
  roleApplications,
} from '../db/schema'

const routes = new Hono()

type Snapshot = {
  profiles: CandidateProfile[]
  applications: RoleApplication[]
  reviews: FutureRoleReview[]
}

type ApiErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'CONFLICT'
type ValidationIssue = { path: unknown[]; message: string }
type SafeParseSchema<T> = {
  safeParse(value: unknown):
    | { success: true; data: T }
    | {
        success: false
        error: { issues: ValidationIssue[] }
      }
}

function errorResponse(
  context: Context,
  status: 400 | 404 | 409,
  code: ApiErrorCode,
  message: string,
  issues?: ValidationIssue[],
) {
  return context.json(
    {
      error: {
        code,
        message,
        ...(issues
          ? {
              issues: issues.map((issue) => ({
                path: issue.path.filter(
                  (part): part is string | number =>
                    typeof part === 'string' || typeof part === 'number',
                ),
                message: issue.message,
              })),
            }
          : {}),
      },
    },
    status,
  )
}

function validationError(context: Context, issues: ValidationIssue[]) {
  return errorResponse(
    context,
    400,
    'VALIDATION_ERROR',
    'The request did not match the expected schema.',
    issues,
  )
}

function notFound(context: Context, message: string) {
  return errorResponse(context, 404, 'NOT_FOUND', message)
}

function conflict(context: Context, message: string) {
  return errorResponse(context, 409, 'CONFLICT', message)
}

async function parseJson<T>(
  context: Context,
  schema: SafeParseSchema<T>,
) {
  let value: unknown
  try {
    value = await context.req.json()
  } catch {
    value = undefined
  }
  return schema.safeParse(value)
}

function parseCandidateProfile(
  row: typeof candidateProfiles.$inferSelect,
): CandidateProfile {
  return candidateProfileSchema.parse({
    candidateId: row.candidateId,
    ...(row.displayName === null ? {} : { displayName: row.displayName }),
    sourceChannel: row.sourceChannel,
    ...(row.skillsJson === null ? {} : { skills: JSON.parse(row.skillsJson) }),
  })
}

function parseRoleApplication(
  row: typeof roleApplications.$inferSelect,
): RoleApplication {
  return roleApplicationSchema.parse({
    applicationId: row.applicationId,
    candidateId: row.candidateId,
    role: row.role,
    department: row.department,
    stage: row.stage,
    stageHistory: JSON.parse(row.stageHistoryJson),
    outcome: row.outcome,
    updatedAt: row.updatedAt,
  })
}

function parseFutureRoleReview(
  row: typeof futureRoleReviews.$inferSelect,
): FutureRoleReview {
  return futureRoleReviewSchema.parse({
    reviewId: row.reviewId,
    candidateId: row.candidateId,
    triggeringApplicationId: row.triggeringApplicationId,
    status: row.status,
    reviewerId: row.reviewerId,
    reviewedAt: row.reviewedAt,
  })
}

function loadSnapshot(): Snapshot {
  return {
    profiles: db.select().from(candidateProfiles).all().map(parseCandidateProfile),
    applications: db.select().from(roleApplications).all().map(parseRoleApplication),
    reviews: db.select().from(futureRoleReviews).all().map(parseFutureRoleReview),
  }
}

function isEligibleForReuseReview(application: RoleApplication) {
  const reachedStages = new Set(
    application.stageHistory.map((event) => event.stage),
  )
  return (
    application.outcome === 'Not selected' &&
    reachedStages.has('Screening passed') &&
    reachedStages.has('Final interview')
  )
}

function reviewByApplicationId(snapshot: Snapshot, applicationId: string) {
  return (
    snapshot.reviews.find(
      (review) => review.triggeringApplicationId === applicationId,
    ) ?? null
  )
}

function profileDetail(
  profile: CandidateProfile,
  snapshot: Snapshot,
): CandidateProfileDetail {
  const applications = snapshot.applications
    .filter((application) => application.candidateId === profile.candidateId)
    .map((application) => ({
      ...application,
      reuseReview: reviewByApplicationId(snapshot, application.applicationId),
      reuseReviewEligible: isEligibleForReuseReview(application),
    }))

  return candidateProfileDetailSchema.parse({ ...profile, applications })
}

function applicationWithProfile(
  application: RoleApplication,
  profile: CandidateProfile,
  snapshot: Snapshot,
): RoleApplicationWithCandidateProfile {
  return roleApplicationResponseSchema.shape.data.parse({
    ...application,
    candidateProfile: profile,
    reuseReview: reviewByApplicationId(snapshot, application.applicationId),
    reuseReviewEligible: isEligibleForReuseReview(application),
  })
}

function reviewWithContext(
  review: FutureRoleReview,
  snapshot: Snapshot,
): FutureRoleReviewWithContext {
  const candidateProfile = snapshot.profiles.find(
    (profile) => profile.candidateId === review.candidateId,
  )
  const triggeringApplication = snapshot.applications.find(
    (application) =>
      application.applicationId === review.triggeringApplicationId,
  )

  if (!candidateProfile || !triggeringApplication) {
    throw new Error(`Review ${review.reviewId} references missing data.`)
  }

  return futureRoleReviewResponseSchema.shape.data.parse({
    ...review,
    candidateProfile,
    triggeringApplication,
    currentlyEligible: isEligibleForReuseReview(triggeringApplication),
  })
}

function profileMatches(
  profile: CandidateProfile,
  snapshot: Snapshot,
  query: string,
) {
  const linkedApplications = snapshot.applications.filter(
    (application) => application.candidateId === profile.candidateId,
  )
  const haystack = [
    profile.candidateId,
    ...(profile.displayName ? [profile.displayName] : []),
    profile.sourceChannel,
    ...(profile.skills ?? []),
    ...linkedApplications.flatMap((application) => [
      application.role,
      application.department,
    ]),
  ]
  return haystack.some((value) => value.toLowerCase().includes(query))
}

function applicationMatches(
  application: RoleApplication,
  profile: CandidateProfile,
  query: string,
) {
  const haystack = [
    application.applicationId,
    application.role,
    application.department,
    profile.candidateId,
    ...(profile.displayName ? [profile.displayName] : []),
    profile.sourceChannel,
    ...(profile.skills ?? []),
  ]
  return haystack.some((value) => value.toLowerCase().includes(query))
}

routes.get('/role-options', (context) => {
  const applications = loadSnapshot().applications
  const roleMap = new Map<string, { role: string; department: string }>()

  for (const application of applications) {
    roleMap.set(`${application.role}\u0000${application.department}`, {
      role: application.role,
      department: application.department,
    })
  }

  const roles = [...roleMap.values()].sort(
    (left, right) =>
      left.role.localeCompare(right.role) ||
      left.department.localeCompare(right.department),
  )
  const departments = [...new Set(roles.map((role) => role.department))].sort(
    (left, right) => left.localeCompare(right),
  )

  return context.json(
    roleOptionsResponseSchema.parse({
      data: {
        roles,
        departments,
        stages: stageSchema.options,
        outcomes: outcomeSchema.options,
        reuseReviewStatuses: reuseReviewStatusSchema.options,
      },
    }),
  )
})

routes.get('/candidate-profiles', (context) => {
  const query = candidateProfilesQuerySchema.safeParse(context.req.query())
  if (!query.success) return validationError(context, query.error.issues)

  const snapshot = loadSnapshot()
  const search = query.data.q?.toLowerCase()
  const data = snapshot.profiles
    .filter(
      (profile) => !search || profileMatches(profile, snapshot, search),
    )
    .sort((left, right) => left.candidateId.localeCompare(right.candidateId))
    .map((profile) => profileDetail(profile, snapshot))

  return context.json(candidateProfilesResponseSchema.parse({ data }))
})

routes.get('/candidate-profiles/:candidateId', (context) => {
  const params = candidateProfileParamsSchema.safeParse(context.req.param())
  if (!params.success) return validationError(context, params.error.issues)

  const snapshot = loadSnapshot()
  const profile = snapshot.profiles.find(
    (item) => item.candidateId === params.data.candidateId,
  )
  if (!profile) return notFound(context, 'Candidate profile was not found.')

  return context.json(
    candidateProfileResponseSchema.parse({
      data: profileDetail(profile, snapshot),
    }),
  )
})

routes.get('/role-applications', (context) => {
  const query = roleApplicationsQuerySchema.safeParse(context.req.query())
  if (!query.success) return validationError(context, query.error.issues)

  const snapshot = loadSnapshot()
  const search = query.data.q?.toLowerCase()
  const profilesById = new Map(
    snapshot.profiles.map((profile) => [profile.candidateId, profile]),
  )
  const data = snapshot.applications
    .filter((application) =>
      query.data.role ? application.role === query.data.role : true,
    )
    .filter((application) =>
      query.data.department
        ? application.department === query.data.department
        : true,
    )
    .filter((application) =>
      query.data.stage ? application.stage === query.data.stage : true,
    )
    .filter((application) =>
      query.data.outcome ? application.outcome === query.data.outcome : true,
    )
    .filter((application) => {
      if (!search) return true
      const profile = profilesById.get(application.candidateId)
      return profile ? applicationMatches(application, profile, search) : false
    })
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map((application) => {
      const profile = profilesById.get(application.candidateId)
      if (!profile) throw new Error('An application references a missing profile.')
      return applicationWithProfile(application, profile, snapshot)
    })

  return context.json(roleApplicationsResponseSchema.parse({ data }))
})

routes.get('/role-applications/:applicationId', (context) => {
  const params = updateRoleApplicationParamsSchema.safeParse(context.req.param())
  if (!params.success) return validationError(context, params.error.issues)

  const snapshot = loadSnapshot()
  const application = snapshot.applications.find(
    (item) => item.applicationId === params.data.applicationId,
  )
  if (!application) return notFound(context, 'Role application was not found.')

  const profile = snapshot.profiles.find(
    (item) => item.candidateId === application.candidateId,
  )
  if (!profile) throw new Error('An application references a missing profile.')

  return context.json(
    roleApplicationResponseSchema.parse({
      data: applicationWithProfile(application, profile, snapshot),
    }),
  )
})

routes.post('/role-applications', async (context) => {
  const body = await parseJson(context, createRoleApplicationRequestSchema)
  if (!body.success) return validationError(context, body.error.issues)

  const snapshot = loadSnapshot()
  const profile = snapshot.profiles.find(
    (item) => item.candidateId === body.data.candidateId,
  )
  if (!profile) return notFound(context, 'Candidate profile was not found.')

  const eligibleApplications = snapshot.applications.filter(
    (application) =>
      application.candidateId === profile.candidateId &&
      isEligibleForReuseReview(application),
  )
  const hasApprovedCurrentReview = eligibleApplications.some(
    (application) =>
      reviewByApplicationId(snapshot, application.applicationId)?.status ===
      'Approved',
  )
  if (eligibleApplications.length > 0 && !hasApprovedCurrentReview) {
    return conflict(
      context,
      'An eligible prior application requires an approved future-role review before another application can be created.',
    )
  }

  const now = new Date().toISOString()
  const application = roleApplicationSchema.parse({
    applicationId: `APP-${crypto.randomUUID()}`,
    candidateId: profile.candidateId,
    role: body.data.role,
    department: body.data.department,
    stage: 'Added to role',
    stageHistory: [{ stage: 'Added to role', reachedAt: now }],
    outcome: null,
    updatedAt: now,
  })

  db.insert(roleApplications)
    .values({
      applicationId: application.applicationId,
      candidateId: application.candidateId,
      role: application.role,
      department: application.department,
      stage: application.stage,
      stageHistoryJson: JSON.stringify(application.stageHistory),
      outcome: application.outcome,
      updatedAt: application.updatedAt,
    })
    .run()

  return context.json(
    roleApplicationResponseSchema.parse({
      data: applicationWithProfile(application, profile, snapshot),
    }),
    201,
  )
})

routes.patch('/role-applications/:applicationId', async (context) => {
  const params = updateRoleApplicationParamsSchema.safeParse(context.req.param())
  if (!params.success) return validationError(context, params.error.issues)

  const body = await parseJson(context, updateRoleApplicationRequestSchema)
  if (!body.success) return validationError(context, body.error.issues)

  const snapshot = loadSnapshot()
  const previous = snapshot.applications.find(
    (item) => item.applicationId === params.data.applicationId,
  )
  if (!previous) return notFound(context, 'Role application was not found.')

  const nextStage = body.data.stage ?? previous.stage
  const stageHistory =
    body.data.stage && body.data.stage !== previous.stage
      ? [
          ...previous.stageHistory,
          { stage: body.data.stage, reachedAt: new Date().toISOString() },
        ]
      : previous.stageHistory
  const application = roleApplicationSchema.parse({
    ...previous,
    stage: nextStage,
    stageHistory,
    outcome:
      body.data.outcome === undefined ? previous.outcome : body.data.outcome,
    updatedAt: new Date().toISOString(),
  })

  db.update(roleApplications)
    .set({
      stage: application.stage,
      stageHistoryJson: JSON.stringify(application.stageHistory),
      outcome: application.outcome,
      updatedAt: application.updatedAt,
    })
    .where(eq(roleApplications.applicationId, application.applicationId))
    .run()

  const profile = snapshot.profiles.find(
    (item) => item.candidateId === application.candidateId,
  )
  if (!profile) throw new Error('An application references a missing profile.')

  return context.json(
    roleApplicationResponseSchema.parse({
      data: applicationWithProfile(application, profile, snapshot),
    }),
  )
})

routes.get('/reuse-reviews', (context) => {
  const query = reuseReviewsQuerySchema.safeParse(context.req.query())
  if (!query.success) return validationError(context, query.error.issues)

  const snapshot = loadSnapshot()
  const data = snapshot.reviews
    .filter((review) =>
      query.data.status ? review.status === query.data.status : true,
    )
    .filter((review) =>
      query.data.candidateId
        ? review.candidateId === query.data.candidateId
        : true,
    )
    .map((review) => reviewWithContext(review, snapshot))
    .sort((left, right) =>
      (right.reviewedAt ?? '').localeCompare(left.reviewedAt ?? ''),
    )

  return context.json(futureRoleReviewsResponseSchema.parse({ data }))
})

routes.post(
  '/candidate-profiles/:candidateId/reuse-reviews',
  async (context) => {
    const params = candidateProfileParamsSchema.safeParse(context.req.param())
    if (!params.success) return validationError(context, params.error.issues)

    const body = await parseJson(
      context,
      createFutureRoleReviewRequestSchema,
    )
    if (!body.success) return validationError(context, body.error.issues)

    const snapshot = loadSnapshot()
    const profile = snapshot.profiles.find(
      (item) => item.candidateId === params.data.candidateId,
    )
    if (!profile) return notFound(context, 'Candidate profile was not found.')

    const triggeringApplication = snapshot.applications.find(
      (item) =>
        item.applicationId === body.data.triggeringApplicationId &&
        item.candidateId === profile.candidateId,
    )
    if (!triggeringApplication) {
      return notFound(
        context,
        'The triggering application was not found for this candidate.',
      )
    }
    if (!isEligibleForReuseReview(triggeringApplication)) {
      return conflict(
        context,
        'A future-role review can only be requested after Screening passed, Final interview, and Not selected.',
      )
    }
    if (reviewByApplicationId(snapshot, triggeringApplication.applicationId)) {
      return conflict(
        context,
        'A future-role review already exists for this application.',
      )
    }

    const review = futureRoleReviewSchema.parse({
      reviewId: `REV-${crypto.randomUUID()}`,
      candidateId: profile.candidateId,
      triggeringApplicationId: triggeringApplication.applicationId,
      status: 'Pending',
      reviewerId: null,
      reviewedAt: null,
    })
    db.insert(futureRoleReviews)
      .values({
        reviewId: review.reviewId,
        candidateId: review.candidateId,
        triggeringApplicationId: review.triggeringApplicationId,
        status: review.status,
        reviewerId: review.reviewerId,
        reviewedAt: review.reviewedAt,
      })
      .run()

    const updatedSnapshot = {
      ...snapshot,
      reviews: [...snapshot.reviews, review],
    }
    return context.json(
      futureRoleReviewResponseSchema.parse({
        data: reviewWithContext(review, updatedSnapshot),
      }),
      201,
    )
  },
)

routes.patch('/reuse-reviews/:reviewId', async (context) => {
  const params = updateFutureRoleReviewParamsSchema.safeParse(
    context.req.param(),
  )
  if (!params.success) return validationError(context, params.error.issues)

  const body = await parseJson(context, updateFutureRoleReviewRequestSchema)
  if (!body.success) return validationError(context, body.error.issues)

  const snapshot = loadSnapshot()
  const review = snapshot.reviews.find(
    (item) => item.reviewId === params.data.reviewId,
  )
  if (!review) return notFound(context, 'Future-role review was not found.')
  if (review.status !== 'Pending') {
    return conflict(context, 'Only pending reviews can be decided.')
  }

  const triggeringApplication = snapshot.applications.find(
    (item) => item.applicationId === review.triggeringApplicationId,
  )
  if (!triggeringApplication) {
    throw new Error('A review references a missing role application.')
  }
  if (!isEligibleForReuseReview(triggeringApplication)) {
    return conflict(
      context,
      'This review cannot be decided because its application no longer meets the review conditions.',
    )
  }

  const decidedReview = futureRoleReviewSchema.parse({
    ...review,
    status: body.data.status,
    reviewerId: body.data.reviewerId,
    reviewedAt: new Date().toISOString(),
  })
  db.update(futureRoleReviews)
    .set({
      status: decidedReview.status,
      reviewerId: decidedReview.reviewerId,
      reviewedAt: decidedReview.reviewedAt,
    })
    .where(
      and(
        eq(futureRoleReviews.reviewId, decidedReview.reviewId),
        eq(futureRoleReviews.status, 'Pending'),
      ),
    )
    .run()

  const updatedSnapshot = {
    ...snapshot,
    reviews: snapshot.reviews.map((item) =>
      item.reviewId === decidedReview.reviewId ? decidedReview : item,
    ),
  }
  return context.json(
    futureRoleReviewResponseSchema.parse({
      data: reviewWithContext(decidedReview, updatedSnapshot),
    }),
  )
})

export { routes as candidatePipelineRoutes }
