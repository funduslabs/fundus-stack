import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { useAssigneeColumns } from "../hooks/useAssigneeColumns.tsx";
import type { IAssigneesSectionProps } from "../interfaces/IAssigneesSectionProps.ts";

/**
 * The `AssigneesSection` while the role or permission itself is read.
 *
 * @param props Whether it is a role or a permission.
 * @returns The section with the placeholder rows of its table.
 */
export function AssigneesSkeleton({ kind }: Pick<IAssigneesSectionProps, "kind">): JSX.Element {
  const t = useAccessText();
  const columns = useAssigneeColumns(({ id }) => id);
  return (
    <PageSection title={t.fixed("assigneesTitle")} description={t.fixed(ACCESS_KIND_TEXTS[kind].assignees)}>
      <DataTable
        caption={t("assigneesTitle")}
        columns={columns}
        rows={[]}
        getRowId={({ id }) => id}
        isLoading
        loadingRowCount={3}
      />
    </PageSection>
  );
}
