import { useConsoleText } from "../hooks/useConsoleText.ts";
import { ArrowRight, Check, Pencil, ShieldAlert, UserPlus } from "lucide-react";
import { Alert } from "../../../components/Alert.tsx";
import { Avatar } from "../../../components/Avatar.tsx";
import { Badge } from "../../../components/Badge.tsx";
import { Button } from "../../../components/Button.tsx";
import { Card, CardContent, CardHeader } from "../../../components/Card.tsx";
import { Readout } from "../../../components/Readout.tsx";
import { StatusIndicator } from "../../../components/StatusIndicator.tsx";
import { Timeline } from "../../../components/Timeline.tsx";
import { toast } from "../../../services/toast.ts";
import { Page, PageHeader } from "../../../components/Page.tsx";
import type { Navigate } from "./Console.tsx";
import { approvals, hourlyCalls } from "../constants/data.ts";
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

/** The times under the chart's axis. */
const AXIS_HOURS = ["00:00", "06:00", "12:00", "18:00", "23:00"] as const;

function CallsChart() {
  const t = useConsoleText();
  const max = Math.max(...hourlyCalls);
  const total = hourlyCalls.reduce((sum, value) => sum + value, 0);
  return (
    <div>
      <div className="mb-4 flex items-baseline gap-3">
        <span className="text-3xl font-display font-medium tracking-display tabular-nums">
          {total.toLocaleString("en")}
        </span>
        <span className="text-sm text-fg-muted">{t("console.overviewPage.callsInTheLast24")}</span>
      </div>
      <p className="sr-only">
        {t("console.overviewPage.toolCallsPerHourOver", { max: max.toLocaleString("en") })}
      </p>
      <div aria-hidden="true" className="grid h-36 grid-cols-[auto_1fr] gap-3">
        <div className="flex flex-col justify-between text-end text-xs text-fg-muted tabular-nums">
          <span>{max.toLocaleString("en")}</span>
          <span>{Math.round(max / 2).toLocaleString("en")}</span>
          <span>{0}</span>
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
        {AXIS_HOURS.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
    </div>
  );
}

export function OverviewPage({ navigate }: { navigate: Navigate }): JSX.Element {
  const t = useConsoleText();
  return (
    <Page>
      <PageHeader
        title={t("console.overviewPage.goodAfternoonAda")}
        description={t("console.overviewPage.hereIsWhatYourAgents")}
        actions={
          <>
            <Button onClick={() => navigate("audit")}>{t("console.overviewPage.viewAuditLog")}</Button>
            <Button variant="primary" onClick={() => navigate("servers")}>
              {t("console.overviewPage.manageServers")} <ArrowRight />
            </Button>
          </>
        }
      />

      <Alert
        tone="info"
        title={t("console.overviewPage.observeModeIsOnFor")}
        className="mb-6"
        actions={
          <Button size="sm" onClick={() => navigate("policies")}>
            {t("console.overviewPage.reviewPolicies")}
          </Button>
        }
      >
        {t("console.overviewPage.agentsMayOnlyPostTo")}
      </Alert>

      <Card className="mb-6">
        <CardHeader
          title={t("console.overviewPage.gateway")}
          description={t("console.overviewPage.euCentral13Nodes")}
          titleAs="h2"
          actions={
            <StatusIndicator tone="success" isLive>
              {t("console.overviewPage.online")}
            </StatusIndicator>
          }
        />
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Readout label={t("console.overviewPage.requestsS")} value="312" />
          <Readout label={t("console.overviewPage.openSessions")} value="1,204" />
          <Readout
            label={t("console.overviewPage.gatewayOverhead")}
            value="9"
            unit={t("console.overviewPage.ms")}
          />
          <Readout label={t("console.overviewPage.uptime")} value="41d 07:12" />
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
          <CardHeader
            title={t("console.overviewPage.toolCalls")}
            description={t("console.overviewPage.allServersAllAgents")}
            titleAs="h2"
          />
          <CardContent>
            <CallsChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title={t("console.overviewPage.pendingApprovals")}
            description={t("console.overviewPage.requestsWaitingForYou")}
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
                      <span className="text-fg-muted">{t("console.overviewPage.requests")}</span>{" "}
                      {approval.what}
                    </p>
                    <p className="text-sm text-fg-muted">
                      {t("console.overviewPage.approvalReason", { why: approval.why, age: approval.age })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pl-8.5">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => toast(`Approved for ${approval.who}`, { variant: "success" })}
                  >
                    {t("console.overviewPage.approve")}
                  </Button>
                  <Button size="sm" onClick={() => toast(`Denied for ${approval.who}`)}>
                    {t("console.overviewPage.deny")}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title={t("console.overviewPage.recentActivity")} titleAs="h2" />
        <CardContent>
          <Timeline
            items={[
              {
                id: "1",
                title: (
                  <>
                    <strong className="font-medium">{t("console.overviewPage.graceHopper")}</strong>{" "}
                    {t("console.overviewPage.approvedAccessTo")}{" "}
                    <strong className="font-medium">{t("console.overviewPage.warehouse")}</strong>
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
