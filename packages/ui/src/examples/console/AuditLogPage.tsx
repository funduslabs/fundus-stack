// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { Bot, Download, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "../../components/Avatar.tsx";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { DataTable, type DataTableColumn } from "../../components/DataTable.tsx";
import { Input } from "../../components/Input.tsx";
import { Pagination } from "../../components/Pagination.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../components/SegmentedControl.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/Select.tsx";
import { Page, PageHeader } from "../../layouts/Page.tsx";
import { type AuditEvent, auditEvents, decisionTone } from "./data.ts";

const columns: DataTableColumn<AuditEvent>[] = [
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

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [range, setRange] = useState("24h");
  return (
    <Page width="wide">
      <PageHeader
        title="Audit log"
        description="Every decision and change, with tenant, actor and time. Retained for 400 days and streamed to your SIEM."
        actions={
          <Button>
            <Download /> Export CSV
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle px-5 py-3">
          <Input
            size="sm"
            leading={<Search />}
            placeholder="Search events, actors, IDs"
            aria-label="Search audit log"
            className="w-72"
          />
          <Select defaultValue="all">
            <SelectTrigger size="sm" aria-label="Event type" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All events</SelectItem>
              <SelectItem value="tool_call">Tool calls</SelectItem>
              <SelectItem value="approval">Approvals</SelectItem>
              <SelectItem value="policy">Policy changes</SelectItem>
            </SelectContent>
          </Select>
          <SegmentedControl
            aria-label="Time range"
            size="sm"
            value={range}
            onValueChange={setRange}
            className="ml-auto"
          >
            <SegmentedControlItem value="1h">1h</SegmentedControlItem>
            <SegmentedControlItem value="24h">24h</SegmentedControlItem>
            <SegmentedControlItem value="7d">7d</SegmentedControlItem>
            <SegmentedControlItem value="30d">30d</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <DataTable
          caption="Audit events"
          columns={columns}
          rows={auditEvents}
          getRowId={(event) => event.id}
        />
        <div className="flex items-center justify-between border-t border-border-subtle px-5 py-3 text-sm text-fg-muted">
          <span className="tabular-nums">
            {(page - 1) * 10 + 1}–{page * 10} of 48,211 events
          </span>
          <Pagination page={page} pageCount={4_822} onPageChange={setPage} />
        </div>
      </Card>
    </Page>
  );
}
