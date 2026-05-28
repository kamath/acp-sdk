import { createFileRoute } from '@tanstack/react-router'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAcpAgents } from '@/hooks/use-acp'

export const Route = createFileRoute('/')({
  component: Dashboard,
})

function Dashboard() {
  const acpAgentsQuery = useAcpAgents()
  const npxAgents =
    acpAgentsQuery.data?.agents.filter((agent) =>
      agent.distributionTypes.includes('npx'),
    ) ?? []

  return (
    <main className="grid gap-6">
      <section className="grid max-w-3xl gap-3">
        <Badge variant="secondary" className="w-fit">
          Agent Client Protocol
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          ACP registry agents from the typed Hono API.
        </h1>
        <p className="text-muted-foreground">
          This app exposes a root ACP API group and uses a dedicated hook to
          list registered ACP-compatible agents.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>ACP Registry</CardTitle>
          <CardDescription>
            Agents from the Agent Client Protocol registry.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {acpAgentsQuery.isPending ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-24" />
              ))}
            </div>
          ) : null}
          {acpAgentsQuery.isError ? (
            <Alert variant="destructive">
              <AlertTitle>ACP registry request failed</AlertTitle>
              <AlertDescription>
                {acpAgentsQuery.error.message}
              </AlertDescription>
            </Alert>
          ) : null}
          {acpAgentsQuery.data ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">
                  {npxAgents.length} npx-compatible agents
                </Badge>
                <span>Registry schema {acpAgentsQuery.data.registryVersion}</span>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {npxAgents.map((agent) => (
                  <li key={agent.id} className="rounded-md border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-medium">{agent.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {agent.description}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        {agent.version}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {agent.distributionTypes.map((type) => (
                        <Badge key={type} variant="secondary">
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </CardContent>
      </Card>
    </main>
  )
}
