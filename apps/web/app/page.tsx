import type { ComponentStatus } from "@app/shared";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchHealth } from "@/lib/health";

export default async function StatusPage() {
  // Check on every visit instead of once during the build.
  await connection();
  const health = await fetchHealth();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center p-4">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>System status</h1>
          </CardTitle>
          <CardDescription>Checked each time you open this page.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="divide-y">
            <StatusRow name="API" status={health?.api ?? "unhealthy"} />
            <StatusRow name="Database" status={health?.database ?? "unknown"} />
          </dl>
          {health === null && (
            <p role="status" className="text-muted-foreground text-sm">
              We can&apos;t reach the API right now. The problem is on our side.
              Please try again in a moment.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

const statusDisplay = {
  healthy: { label: "Healthy", variant: "secondary" },
  unhealthy: { label: "Unavailable", variant: "destructive" },
  unknown: { label: "Unknown", variant: "outline" },
} as const;

function StatusRow({
  name,
  status,
}: {
  name: string;
  status: ComponentStatus | "unknown";
}) {
  const { label, variant } = statusDisplay[status];
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="text-sm font-medium">{name}</dt>
      <dd>
        <Badge variant={variant}>{label}</Badge>
      </dd>
    </div>
  );
}
