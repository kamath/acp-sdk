import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'

import { jsonContent } from '../lib/openapi'

const ACP_REGISTRY_URL =
  'https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json'

const registryAgentSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    version: z.string(),
    description: z.string(),
    repository: z.string().optional(),
    website: z.string().optional(),
    license: z.string().optional(),
    icon: z.string().optional(),
    distribution: z.record(z.string(), z.unknown()),
  })
  .passthrough()

const registrySchema = z.object({
  version: z.string(),
  agents: z.array(registryAgentSchema),
})

const acpAgentSchema = z
  .object({
    id: z.string().openapi({ example: 'codex-cli' }),
    name: z.string().openapi({ example: 'Codex CLI' }),
    version: z.string().openapi({ example: '0.15.0' }),
    description: z
      .string()
      .openapi({ example: "ACP adapter for OpenAI's coding assistant" }),
    repository: z
      .string()
      .optional()
      .openapi({ example: 'https://github.com/openai/codex' }),
    website: z
      .string()
      .optional()
      .openapi({ example: 'https://github.com/openai/codex' }),
    license: z.string().optional().openapi({ example: 'Apache-2.0' }),
    icon: z
      .string()
      .optional()
      .openapi({
        example:
          'https://cdn.agentclientprotocol.com/registry/v1/latest/codex-cli.svg',
      }),
    distributionTypes: z.array(z.string()).openapi({ example: ['npx'] }),
  })
  .openapi('AcpAgent')

const acpAgentsResponseSchema = z
  .object({
    registryVersion: z.string().openapi({ example: '1.0.0' }),
    registryUrl: z.string().openapi({ example: ACP_REGISTRY_URL }),
    count: z.number().int().nonnegative().openapi({ example: 31 }),
    agents: z.array(acpAgentSchema),
  })
  .openapi('AcpAgentsResponse')

const errorResponseSchema = z
  .object({
    error: z.string().openapi({ example: 'Unable to load ACP registry' }),
  })
  .openapi('AcpRegistryErrorResponse')

const listAgentsRoute = createRoute({
  method: 'get',
  path: '/agents',
  tags: ['ACP'],
  summary: 'List ACP registry agents',
  responses: {
    200: {
      description: 'ACP registry agents',
      content: jsonContent(acpAgentsResponseSchema),
    },
    502: {
      description: 'ACP registry request failed',
      content: jsonContent(errorResponseSchema),
    },
  },
})

export const acpRoutes = new OpenAPIHono().openapi(listAgentsRoute, async (c) => {
  try {
    const response = await fetch(ACP_REGISTRY_URL, {
      headers: { accept: 'application/json' },
    })

    if (!response.ok) {
      return c.json({ error: 'Unable to load ACP registry' }, 502)
    }

    const registry = registrySchema.parse(await response.json())
    const agents = registry.agents
      .map((agent) => ({
        id: agent.id,
        name: agent.name,
        version: agent.version,
        description: agent.description,
        repository: agent.repository,
        website: agent.website,
        license: agent.license,
        icon: agent.icon,
        distributionTypes: Object.keys(agent.distribution).sort(),
      }))
      .sort((left, right) => left.name.localeCompare(right.name))

    return c.json(
      {
        registryVersion: registry.version,
        registryUrl: ACP_REGISTRY_URL,
        count: agents.length,
        agents,
      },
      200,
    )
  } catch {
    return c.json({ error: 'Unable to load ACP registry' }, 502)
  }
})
