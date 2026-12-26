import { Search } from "lucide-react";
import { useState, type JSX } from "react";
import { DataTableToolbar } from "../../components/components/DataTableToolbar.tsx";
import { Input } from "../../components/components/Input.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../components/components/SegmentedControl.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { AuditEventTypeSelect } from "./AuditEventTypeSelect.tsx";

/**
 * The filters above the example console's audit log.
 *
 * @returns The toolbar with the search, the event type and the time range.
 */
export function AuditLogToolbar(): JSX.Element {
  const t = useConsoleText();
  const [range, setRange] = useState("24h");
  function handleRangeChange(value: string): void {
    setRange(value);
  }
  return (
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
      <AuditEventTypeSelect />
      <SegmentedControl
        aria-label={t("console.auditLogPage.timeRange")}
        size="sm"
        value={range}
        onValueChange={handleRangeChange}
      >
        <SegmentedControlItem value="1h">{t("console.auditLogPage.n1h")}</SegmentedControlItem>
        <SegmentedControlItem value="24h">{t("console.auditLogPage.n24h")}</SegmentedControlItem>
        <SegmentedControlItem value="7d">{t("console.auditLogPage.n7d")}</SegmentedControlItem>
        <SegmentedControlItem value="30d">{t("console.auditLogPage.n30d")}</SegmentedControlItem>
      </SegmentedControl>
    </DataTableToolbar>
  );
}
