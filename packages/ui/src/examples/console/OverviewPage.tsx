import { ArrowRight, Check, Pencil, ShieldAlert, UserPlus } from "lucide-react";
import { Alert } from "../../components/Alert.tsx";
import { Avatar } from "../../components/Avatar.tsx";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { Card, CardContent, CardHeader } from "../../components/Card.tsx";
import { Readout } from "../../components/Readout.tsx";
import { StatusIndicator } from "../../components/StatusIndicator.tsx";
import { Timeline } from "../../components/Timeline.tsx";
import { toast } from "../../lib/toast.ts";
import { Page, PageHeader } from "../../layouts/Page.tsx";
import type { Navigate } from "./Console.tsx";
import { approvals, hourlyCalls } from "./data.ts";
import type { JSX } from "react/jsx-runtime";

const stats = [
  {
    label: "Tool calls today",
    value: "21,920",
    change: "+12.4%",
    tone: "success" as const,
    hint: "vs. yesterday",
  },
  {
    label: "Blocked by policy",
    value: "214",
    change: "+3.1%",
    tone: "warning" as const,
    hint: "0.98% of calls",
  },
  { label: "Active agents", value: "38", change: "+2", tone: "neutral" as const, hint: "across 6 servers" },
  {
    label: "p95 latency",
    value: "184 ms",
    change: "−22 ms",
    tone: "success" as const,
    hint: "gateway overhead 9 ms",
  },
];

function CallsChart() {
  const max = Math.max(...hourlyCalls);
  const total = hourlyCalls.reduce((sum, value) => sum + value, 0);
  return (
    <div>
      <div className="mb-4 flex items-baseline gap-3">
        <span className="text-3xl font-display font-medium tracking-display tabular-nums">
          {total.toLocaleString("en")}
        </span>
        <span className="text-sm text-fg-muted">calls in the last 24 hours</span>
      </div>
      <p className="sr-only">
        Tool calls per hour over the last 24 hours, peaking at {max.toLocaleString("en")}.
      </p>
      <div aria-hidden="true" className="grid h-36 grid-cols-[auto_1fr] gap-3">
        <div className="flex flex-col justify-between text-end text-xs text-fg-muted tabular-nums">
          <span>{max.toLocaleString("en")}</span>
          <span>{Math.round(max / 2).toLocaleString("en")}</span>
          <span>0</span>
        </div>
        <div className="flex items-end gap-1 border-b border-l border-border-subtle pl-1">
          {hourlyCalls.map((value, hour) => (
            <div
              // oxlint-disable-next-line react/no-array-index-key -- one bar per hour
              key={hour}
              className="flex-1 bg-data/85 hover:bg-data"
              style={{ height: `${(value / max) * 100}%` }}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 ml-12 flex justify-between text-xs text-fg-muted tabular-nums">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
}

export function OverviewPage({ navigate }: { navigate: Navigate }): JSX.Element {
  return (
    <Page>
      <PageHeader
        title="Good afternoon, Ada"
        description="Here is what your agents did today and what needs your attention."
        actions={
          <>
            <Button onClick={() => navigate("audit")}>View audit log</Button>
            <Button variant="primary" onClick={() => navigate("servers")}>
              Manage servers <ArrowRight />
            </Button>
          </>
        }
      />

      <Alert
        tone="info"
        title="Observe mode is on for 1 policy"
        className="mb-6"
        actions={
          <Button size="sm" onClick={() => navigate("policies")}>
            Review policies
          </Button>
        }
      >
        “Agents may only post to their own channels” logs decisions but does not block requests yet. 15
        requests would have been blocked in the last 24 hours.
      </Alert>

      <Card className="mb-6">
        <CardHeader
          title="Gateway"
          description="eu-central-1 · 3 nodes · v2026.11.3"
          titleAs="h2"
          actions={
            <StatusIndicator tone="success" live>
              Online
            </StatusIndicator>
          }
        />
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Readout label="Requests / s" value="312" />
          <Readout label="Open sessions" value="1,204" />
          <Readout label="Gateway overhead" value="9" unit="ms" />
          <Readout label="Uptime" value="41d 07:12" />
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-1 p-5">
            <p className="text-sm text-fg-muted">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-medium tracking-display tabular-nums">
                {stat.value}
              </span>
              <Badge tone={stat.tone}>{stat.change}</Badge>
            </div>
            <p className="text-sm text-fg-muted">{stat.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Tool calls" description="All servers, all agents" titleAs="h2" />
          <CardContent>
            <CallsChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Pending approvals"
            description="Requests waiting for you"
            titleAs="h2"
            actions={<Badge tone="data">{approvals.length}</Badge>}
          />
          <CardContent className="flex flex-col divide-y divide-border-subtle">
            {approvals.map((approval) => (
              <div key={approval.id} className="flex flex-col gap-2 py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <Avatar name={approval.who} size="md" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-base">
                      <span className="font-medium">{approval.who}</span>{" "}
                      <span className="text-fg-muted">requests</span> {approval.what}
                    </p>
                    <p className="text-sm text-fg-muted">
                      “{approval.why}” · {approval.age} ago
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pl-8.5">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => toast.success(`Approved for ${approval.who}`)}
                  >
                    Approve
                  </Button>
                  <Button size="sm" onClick={() => toast(`Denied for ${approval.who}`)}>
                    Deny
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Recent activity" titleAs="h2" />
        <CardContent>
          <Timeline
            items={[
              {
                id: "1",
                title: (
                  <>
                    <strong className="font-medium">Grace Hopper</strong> approved access to{" "}
                    <strong className="font-medium">warehouse</strong>
                  </>
                ),
                description: "Valid for 8 hours. Justification: quarterly report.",
                time: "2 min ago",
                icon: <Check />,
                tone: "success",
              },
              {
                id: "2",
                title: "“No write tools outside business hours” blocked a call",
                description: "release-bot tried create_pull_request on github-production.",
                time: "1 h ago",
                icon: <ShieldAlert />,
                tone: "danger",
              },
              { id: "3", title: "Alan Turing edited a policy", time: "Yesterday", icon: <Pencil /> },
              {
                id: "4",
                title: "Ada Lovelace invited 3 members",
                time: "Mon",
                icon: <UserPlus />,
                tone: "data",
              },
            ]}
          />
        </CardContent>
      </Card>
    </Page>
  );
}
