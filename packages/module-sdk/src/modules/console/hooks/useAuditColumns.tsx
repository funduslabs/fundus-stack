// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { Badge } from "../../components/components/Badge.tsx";
import type { IDataTableColumn } from "../../components/interfaces/IDataTableColumn.ts";
import { AuditActorCell } from "../components/AuditActorCell.tsx";
import { DECISION_LABEL } from "../constants/DECISION_LABEL.ts";
import { DECISION_TONE } from "../constants/DECISION_TONE.ts";
import type { IAuditEvent } from "../interfaces/IAuditEvent.ts";
import { useConsoleText } from "./useConsoleText.ts";

/**
 * The columns of the example console's audit log.
 *
 * @returns The columns.
 */
export function useAuditColumns(): readonly IDataTableColumn<IAuditEvent>[] {
  const t = useConsoleText();
  return [
    {
      id: "time",
      header: t("console.auditLogPage.time"),
      width: "7rem",
      cell: (event) => <span className="font-mono text-sm text-fg-muted">{event.time}</span>,
    },
    {
      id: "type",
      header: t("console.auditLogPage.event"),
      cell: (event) => <span className="font-mono text-sm">{event.type}</span>,
    },
    {
      id: "actor",
      header: t("console.auditLogPage.actor"),
      cell: (event) => <AuditActorCell event={event} />,
    },
    {
      id: "resource",
      header: t("console.auditLogPage.resource"),
      cell: (event) => <span className="font-mono text-sm text-fg-muted">{event.resource}</span>,
    },
    {
      id: "decision",
      header: t("console.auditLogPage.decision"),
      align: "end",
      cell: (event) => (
        <Badge tone={DECISION_TONE[event.decision]}>{t(DECISION_LABEL[event.decision])}</Badge>
      ),
    },
  ];
}
