import { OpenAPIHono } from '@hono/zod-openapi'

import { swaggerHtml } from './lib/swagger'
import { acpRoutes } from './routes/acp'

const api = new OpenAPIHono()
  .route('/acp', acpRoutes)
  .doc('/openapi.json', {
    openapi: '3.1.0',
    info: {
      title: 'ACP Hooks API',
      version: '0.0.0',
    },
    servers: [{ url: '/' }],
  })
  .get('/', (c) => c.html(swaggerHtml))

const app = new OpenAPIHono().route('/api', api)

export type AppType = typeof api

export default app
