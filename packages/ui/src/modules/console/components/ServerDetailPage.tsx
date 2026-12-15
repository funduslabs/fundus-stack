import { Check, Pencil, RotateCw, ShieldAlert, TriangleAlert } from "lucide-react";
import type { JSX } from "react/jsx-runtime";
import { Badge } from "../../../components/Badge.tsx";
import { Button } from "../../../components/Button.tsx";
import { Card, CardContent, CardHeader } from "../../../components/Card.tsx";
import { Code } from "../../../components/Code.tsx";
import { CodeBlock } from "../../../components/CodeBlock.tsx";
import { CopyButton } from "../../../components/CopyButton.tsx";
import { DescriptionList } from "../../../components/DescriptionList.tsx";
import { Field } from "../../../components/Field.tsx";
import { Input } from "../../../components/Input.tsx";
import { Page, PageHeader } from "../../../components/Page.tsx";
import { Progress } from "../../../components/Progress.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/Select.tsx";
import { Switch } from "../../../components/Switch.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/Table.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../components/Tabs.tsx";
import { Timeline } from "../../../components/Timeline.tsx";
import { toast } from "../../../services/toast.ts";
import { type McpServer, statusLabel, statusTone, tools } from "../constants/data.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

export function ServerDetailPage({ server }: { server: McpServer }): JSX.Element {
  const t = useConsoleText();
  const config = JSON.stringify(
    {
      name: server.name,
      transport: "streamable-http",
      url: server.url,
      auth: { type: "oauth2", flow: "authorization_code", scopes: ["repo:read", "pull_requests:write"] },
      limits: { requestsPerMinute: 600, timeoutMs: 30_000 },
      tenantId: "ten_acme",
    },
    null,
    2,
  );

  return (
    <Page>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {server.name}
            <Badge tone={statusTone[server.status]} hasDot>
              {statusLabel[server.status]}
            </Badge>
          </span>
        }
        description={
          <span className="flex items-center gap-1">
            <Code>{server.id}</Code>
            <CopyButton
              value={server.id}
              label={t("console.serverDetailPage.copyServerId")}
              className="size-7"
            />
          </span>
        }
        actions={
          <>
            <Button onClick={() => toast(`${server.name} restarted`, { variant: "success" })}>
              <RotateCw /> {t("console.serverDetailPage.restart")}
            </Button>
            <Button variant="primary">
              <Pencil /> {t("console.serverDetailPage.editServer")}
            </Button>
          </>
        }
      />

      <Tabs defaultValue="overview">
        <TabsList aria-label={t("console.serverDetailPage.serverSections")} className="mb-6">
          <TabsTrigger value="overview">{t("console.serverDetailPage.overview")}</TabsTrigger>
          <TabsTrigger value="tools">
            {t("console.serverDetailPage.tools")} <Badge>{tools.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="activity">{t("console.serverDetailPage.activity")}</TabsTrigger>
          <TabsTrigger value="settings">{t("console.serverDetailPage.settings")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="pt-0">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card>
              <CardHeader title={t("console.serverDetailPage.connection")} titleAs="h2" />
              <CardContent>
                <DescriptionList
                  items={[
                    { term: "Endpoint", details: <Code>{server.url}</Code> },
                    { term: "Transport", details: "Streamable HTTP" },
                    { term: "Authentication", details: "OAuth 2.1, per user, PKCE" },
                    { term: "Owner", details: server.owner },
                    { term: "Last seen", details: server.lastSeen },
                    { term: "Tools", details: `${server.tools} (3 write)` },
                  ]}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader title={t("console.serverDetailPage.usageThisMonth")} titleAs="h2" />
              <CardContent className="flex flex-col gap-5">
                {[
                  { label: "Tool calls", value: 184_220, max: 250_000 },
                  { label: "Approvals requested", value: 412, max: 500 },
                  { label: "Error budget used", value: 37, max: 100, unit: "%" },
                ].map((meter) => (
                  <div key={meter.label} className="flex flex-col gap-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-fg-muted">{meter.label}</span>
                      <span className="font-medium tabular-nums">
                        {meter.value.toLocaleString("en")}
                        {meter.unit ?? ` / ${meter.max.toLocaleString("en")}`}
                      </span>
                    </div>
                    <Progress
                      value={meter.value}
                      max={meter.max}
                      tone={meter.value / meter.max > 0.8 ? "warning" : "data"}
                      aria-label={meter.label}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <Card className="mt-4">
            <CardHeader
              title={t("console.serverDetailPage.configuration")}
              description={t("console.serverDetailPage.asStoredByTheGateway")}
              titleAs="h2"
            />
            <CardContent>
              <CodeBlock code={config} copyLabel={t("console.serverDetailPage.copyConfiguration")} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tools" className="pt-0">
          <Card>
            <Table>
              <TableCaption className="sr-only">
                {t("console.serverDetailPage.toolsOf")} {server.name}
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("console.serverDetailPage.tool")}</TableHead>
                  <TableHead>{t("console.serverDetailPage.description")}</TableHead>
                  <TableHead>{t("console.serverDetailPage.access")}</TableHead>
                  <TableHead className="text-end">{t("console.serverDetailPage.calls30D")}</TableHead>
                  <TableHead className="text-end">{t("console.serverDetailPage.p95")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tools.map((tool) => (
                  <TableRow key={tool.name}>
                    <TableCell className="font-mono text-sm">{tool.name}</TableCell>
                    <TableCell className="text-fg-muted">{tool.description}</TableCell>
                    <TableCell>
                      <Badge tone={tool.access === "write" ? "warning" : "neutral"}>{tool.access}</Badge>
                    </TableCell>
                    <TableCell className="text-end tabular-nums">{tool.calls.toLocaleString("en")}</TableCell>
                    <TableCell className="text-end text-fg-muted tabular-nums">
                      {tool.p95.toLocaleString("en")} {t("console.serverDetailPage.ms")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="pt-0">
          <Card>
            <CardContent className="py-5">
              <Timeline
                items={[
                  {
                    id: "1",
                    title: (
                      <>
                        {t("console.serverDetailPage.schemaOf")}{" "}
                        <Code>{t("console.serverDetailPage.searchCode")}</Code>{" "}
                        {t("console.serverDetailPage.changed")}
                      </>
                    ),
                    description: "New optional parameter path_filter. Agents keep working.",
                    time: "2 h ago",
                    icon: <TriangleAlert />,
                    tone: "warning",
                  },
                  {
                    id: "2",
                    title: "A policy blocked create_pull_request",
                    description: "release-bot, outside business hours.",
                    time: "5 h ago",
                    icon: <ShieldAlert />,
                    tone: "danger",
                  },
                  {
                    id: "3",
                    title: `${server.owner} approved 3 new tools`,
                    time: "Yesterday",
                    icon: <Check />,
                    tone: "success",
                  },
                  { id: "4", title: "Server connected", time: "12 Nov 2026" },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="pt-0">
          <Card>
            <CardContent className="flex max-w-xl flex-col gap-5 py-5">
              <Field label={t("console.serverDetailPage.displayName")}>
                <Input defaultValue={server.name} />
              </Field>
              <Field
                label={t("console.serverDetailPage.endpointUrl")}
                description={t("console.serverDetailPage.changingItReValidatesAll")}
              >
                <Input defaultValue={server.url} inputClassName="font-mono text-sm" />
              </Field>
              <Field label={t("console.serverDetailPage.defaultDecisionForNewTools")}>
                <Select defaultValue="ask">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="allow">{t("console.serverDetailPage.allow")}</SelectItem>
                    <SelectItem value="ask">{t("console.serverDetailPage.askForApproval")}</SelectItem>
                    <SelectItem value="block">{t("console.serverDetailPage.block")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label={t("console.serverDetailPage.passUserIdentityToThe")}
                description={t("console.serverDetailPage.sendsAnOnBehalfOf")}
                orientation="horizontal"
                controlPlacement="end"
              >
                <Switch defaultChecked />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
