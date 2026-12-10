import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DatabaseZap, ShieldCheck } from "lucide-react";
import { AdminPage, Panel, Loading, EmptyState } from "@/components/admin-ui";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminListIntegrationKeys } from "@/lib/integration-keys.functions";
import { SCOPE_GROUPS } from "@/lib/integration-keys";
import { PoolCard } from "@/components/key-pool-card";

export const Route = createFileRoute("/_authenticated/admin/integration-keys")({
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { title: "Integration Keys — Autumic Control Center" },
      {
        name: "description",
        content:
          "Manage isolated language-model pools for every automation and voice keys for the Website Assistant.",
      },
      { property: "og:title", content: "Integration Keys" },
      {
        property: "og:description",
        content: "Per-automation key pools with automatic limit switching.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: IntegrationKeysPage,
});

function IntegrationKeysPage() {
  const listFn = useServerFn(adminListIntegrationKeys);
  const { data, isLoading, error } = useQuery({
    queryKey: ["integration-keys"],
    queryFn: () => listFn(),
  });

  if (isLoading)
    return (
      <AdminPage title="Integration Keys" subtitle="Per-automation key pools">
        <Loading label="Loading key pools…" />
      </AdminPage>
    );
  if (error || !data)
    return (
      <AdminPage title="Integration Keys" subtitle="Per-automation key pools">
        <Panel
          title="Could not load keys"
          description={(error as Error)?.message ?? "Unknown error"}
        >
          <EmptyState title="Something went wrong" description="Try refreshing the page." />
        </Panel>
      </AdminPage>
    );
  if (data.notConfigured) {
    return (
      <AdminPage
        title="Integration Keys"
        subtitle="Per-automation key pools with automatic limit switching."
      >
        <Panel title="Connect your databases first" description={data.message}>
          <EmptyState
            title="Databases not connected yet"
            description="Add the 4 database keys in platform settings, then this page fills with every automation's key pools."
            action={
              <Button variant="outline" onClick={() => window.location.reload()}>
                <DatabaseZap className="mr-1 h-4 w-4" /> Re-check
              </Button>
            }
          />
        </Panel>
      </AdminPage>
    );
  }

  const byScope = data.byScope;

  return (
    <AdminPage
      title="Integration Keys"
      subtitle="Every automation has its own key pools. Keys rotate automatically when one hits its limit — conversations never drop."
    >
      <Panel
        title="How rotation works"
        description="Keys are tried in order, least-used first."
        className="min-w-0"
      >
        <div className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            Keys are stored encrypted and are never displayed again after saving. A key that hits a
            limit rests while the next key takes over instantly; resting keys rejoin automatically.
          </p>
        </div>
      </Panel>

      <Tabs defaultValue={SCOPE_GROUPS[0]!.scope} className="mt-6 w-full min-w-0 space-y-4">
        <div className="min-w-0 rounded-xl border border-border bg-card p-1.5">
          <TabsList
            aria-label="Choose an automation"
            className="flex h-auto w-full flex-nowrap justify-start gap-1 overflow-x-auto rounded-lg bg-transparent p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SCOPE_GROUPS.map((g) => (
              <TabsTrigger
                key={g.scope}
                value={g.scope}
                className="min-h-10 shrink-0 rounded-lg px-3 py-2 text-xs sm:px-4 sm:text-sm"
              >
                {g.title}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {SCOPE_GROUPS.map((g) => (
          <TabsContent
            key={g.scope}
            value={g.scope}
            className="mt-0 min-w-0 space-y-4 focus-visible:outline-none"
          >
            <div className="min-w-0 rounded-xl border border-border/70 bg-muted/35 px-4 py-3 sm:px-5">
              <p className="text-sm leading-relaxed text-muted-foreground">{g.tagline}</p>
            </div>
            <div className="grid min-w-0 gap-4">
              {g.pools.map((pool) => (
                <PoolCard
                  key={pool.provider}
                  scope={g.scope}
                  pool={pool}
                  keys={(byScope[g.scope] ?? []).filter((k) => k.provider === pool.provider)}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </AdminPage>
  );
}
