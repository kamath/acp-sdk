import { useQuery } from '@tanstack/react-query'
import type { InferResponseType } from 'hono/client'
import { api } from '@/lib/api'

type AcpAgentsResponse = InferResponseType<typeof api.acp.agents.$get, 200>

export function useAcpAgents() {
  return useQuery({
    queryKey: ['api', 'acp', 'agents'],
    queryFn: async (): Promise<AcpAgentsResponse> => {
      const response = await api.acp.agents.$get()

      if (!response.ok) {
        throw new Error(await response.text())
      }

      return response.json()
    },
  })
}
