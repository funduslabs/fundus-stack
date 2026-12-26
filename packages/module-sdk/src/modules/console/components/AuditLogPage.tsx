import { Download } from "lucide-react";
import { useState, type JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Card } from "../../components/components/Card.tsx";
import { DataTable } from "../../components/components/DataTable.tsx";
import { Page, PageHeader } from "../../components/components/Page.tsx";
import { Pagination } from "../../components/components/Pagination.tsx";
import { AUDIT_EVENTS } from "../constants/AUDIT_EVENTS.ts";
import { useAuditColumns } from "../hooks/useAuditColumns.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { AuditLogToolbar } from "./AuditLogToolbar.tsx";

/**
 * The audit log of the example console.
 *
 * @returns The page with the filters, the table of events and the pagination.
 */
export function AuditLogPage(): JSX.Element {
  const t = useConsoleText();
  const columns = useAuditColumns();
  const [page, setPage] = useState(1);
  function handlePageChange(next: number): void {
    setPage(next);
  }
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
      <AuditLogToolbar />
      <Card>
        <DataTable
          caption={t("console.auditLogPage.auditEvents")}
          columns={columns}
          rows={AUDIT_EVENTS}
          getRowId={(event) => event.id}
        />
        <div className="flex items-center justify-between border-t border-border-subtle px-5 py-3 text-sm text-fg-muted">
          <span className="tabular-nums">
            {t("console.auditLogPage.pageRange", { from: (page - 1) * 10 + 1, to: page * 10 })}
          </span>
          <Pagination page={page} pageCount={4_822} onPageChange={handlePageChange} />
        </div>
      </Card>
    </Page>
  );
}
