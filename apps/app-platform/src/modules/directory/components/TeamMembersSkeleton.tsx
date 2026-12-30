import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamMemberColumns } from "../hooks/useTeamMemberColumns.tsx";

/**
 * The members of a team while the team itself is read.
 *
 * @returns The section with the placeholder rows of its table.
 */
export function TeamMembersSkeleton(): JSX.Element {
  const t = useDirectoryText();
  const columns = useTeamMemberColumns(({ id }) => id);
  return (
    <PageSection title={t.fixed("membersTitle")} description={t.fixed("membersDescription")}>
      <DataTable
        caption={t("membersTitle")}
        columns={columns}
        rows={[]}
        getRowId={({ id }) => id}
        isLoading
        loadingRowCount={4}
      />
    </PageSection>
  );
}
