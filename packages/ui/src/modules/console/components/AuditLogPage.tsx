import { useConsoleText } from "../hooks/useConsoleText.ts";
// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { Bot, Download, Search } from "lucide-react";
import { useState, type JSX } from "react";
import { Avatar } from "../../../components/Avatar.tsx";
import { Badge } from "../../../components/Badge.tsx";
import { Button } from "../../../components/Button.tsx";
import { Card } from "../../../components/Card.tsx";
import { DataTable } from "../../../components/DataTable.tsx";
import { DataTableToolbar } from "../../../components/DataTableToolbar.tsx";
import { Input } from "../../../components/Input.tsx";
import { Page, PageHeader } from "../../../components/Page.tsx";
import { Pagination } from "../../../components/Pagination.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../../components/SegmentedControl.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/Select.tsx";
import type { IDataTableColumn } from "../../../interfaces/IDataTableColumn.ts";
import { auditEvents, decisionTone, type AuditEvent } from "../constants/data.ts";

const columns: IDataTableColumn<AuditEvent>[] = [
  {
    id: "time",
    header: "Time",
    width: "7rem",
    cell: (event) => <span className="font-mono text-sm text-fg-muted">{event.time}</span>,
  },
  {
    id: "type",
    header: "Event",
    cell: (event) => <span className="font-mono text-sm">{event.type}</span>,
  },
  {
    id: "actor",
    header: "Actor",
    cell: (event) => (
      <span className="flex items-center gap-2">
        {event.actorKind === "agent" ? (
          <span className="grid size-5 place-items-center rounded-full bg-surface-sunken text-fg-muted shadow-[inset_0_0_0_1px_var(--color-border)]">
            <Bot className="size-3" aria-hidden="true" />
          </span>
        ) : (
          <Avatar name={event.actor} size="sm" />
        )}
        {event.actor}
      </span>
    ),
  },
  {
    id: "resource",
    header: "Resource",
    cell: (event) => <span className="font-mono text-sm text-fg-muted">{event.resource}</span>,
  },
  {
    id: "decision",
    header: "Decision",
    align: "end",
    cell: (event) => (
      <Badge tone={decisionTone[event.decision]}>
        {event.decision === "info" ? "—" : event.decision[0]?.toUpperCase() + event.decision.slice(1)}
      </Badge>
    ),
  },
];

export function AuditLogPage(): JSX.Element {
  const t = useConsoleText();
  const [page, setPage] = useState(1);
  const [range, setRange] = useState("24h");
  return (
    <Page>
      <PageHeader
        title={t("console.auditLogPage.auditLog")}
        description={t("console.auditLogPage.everyDecisionAndChangeWith")}
        actions={
          <Button>
            <Download /> {t("console.auditLogPage.exportCsv")}
          </Button>
        }
      />
      <DataTableToolbar
        search={
          <Input
            size="sm"
            leading={<Search />}
            placeholder={t("console.auditLogPage.searchEventsActorsIds")}
            aria-label={t("console.auditLogPage.searchAuditLog")}
            className="w-72"
          />
        }
      >
        <Select defaultValue="all">
          <SelectTrigger size="sm" aria-label={t("console.auditLogPage.eventType")} className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("console.auditLogPage.allEvents")}</SelectItem>
            <SelectItem value="tool_call">{t("console.auditLogPage.toolCalls")}</SelectItem>
            <SelectItem value="approval">{t("console.auditLogPage.approvals")}</SelectItem>
            <SelectItem value="policy">{t("console.auditLogPage.policyChanges")}</SelectItem>
          </SelectContent>
        </Select>
        <SegmentedControl
          aria-label={t("console.auditLogPage.timeRange")}
          size="sm"
          value={range}
          onValueChange={setRange}
        >
          <SegmentedControlItem value="1h">{t("console.auditLogPage.n1h")}</SegmentedControlItem>
          <SegmentedControlItem value="24h">{t("console.auditLogPage.n24h")}</SegmentedControlItem>
          <SegmentedControlItem value="7d">{t("console.auditLogPage.n7d")}</SegmentedControlItem>
          <SegmentedControlItem value="30d">{t("console.auditLogPage.n30d")}</SegmentedControlItem>
        </SegmentedControl>
      </DataTableToolbar>
      <Card>
        <DataTable
          caption={t("console.auditLogPage.auditEvents")}
          columns={columns}
          rows={auditEvents}
          getRowId={(event) => event.id}
        />
        <div className="flex items-center justify-between border-t border-border-subtle px-5 py-3 text-sm text-fg-muted">
          <span className="tabular-nums">
            {t("console.auditLogPage.pageRange", { from: (page - 1) * 10 + 1, to: page * 10 })}
          </span>
          <Pagination page={page} pageCount={4_822} onPageChange={setPage} />
        </div>
      </Card>
    </Page>
  );
}
