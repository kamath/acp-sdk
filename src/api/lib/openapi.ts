import type { z } from '@hono/zod-openapi'

export const jsonContent = <Schema extends z.ZodType>(schema: Schema) =>
  ({
    'application/json': {
      schema,
    },
  }) as const
