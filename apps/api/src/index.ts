import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { candidatePipelineRoutes } from './routes/candidate-pipeline'
import { healthRoutes } from './routes/health'

const app = new Hono()
app.use(
  '/api/*',
  cors({
    origin: 'http://localhost:5173',
    allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  }),
)
app.route('/api', healthRoutes)
app.route('/api', candidatePipelineRoutes)

app.notFound((context) =>
  context.json(
    {
      error: {
        code: 'NOT_FOUND',
        message: 'API route was not found.',
      },
    },
    404,
  ),
)

app.onError((error, context) => {
  console.error('API request failed:', error)
  return context.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      },
    },
    500,
  )
})

export default {
  port: 3001,
  fetch: app.fetch,
}
