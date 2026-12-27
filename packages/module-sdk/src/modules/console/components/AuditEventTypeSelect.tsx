import type { JSX } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/components/Select.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The filter of the example console's audit log by event type.
 *
 * @returns The select.
 */
export function AuditEventTypeSelect(): JSX.Element {
  const t = useConsoleText();
  return (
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
  );
}
