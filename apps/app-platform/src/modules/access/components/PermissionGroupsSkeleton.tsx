import { DataTable, PageSection, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { usePermissionColumns } from "../hooks/usePermissionColumns.tsx";

const GROUPS = ["first", "second"] as const;

/**
 * The tables of the permissions while they are read: two namespaces, each with its name and rows.
 *
 * @returns The sections with placeholder rows.
 */
export function PermissionGroupsSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const columns = usePermissionColumns();
  return (
    <>
      {GROUPS.map((group) => (
        <PageSection key={group} title={<Skeleton className="h-5 w-32" />}>
          <DataTable
            caption={i18n.t("orgAccess.loading")}
            columns={columns}
            rows={[]}
            getRowId={({ id }) => id}
            isLoading
          />
        </PageSection>
      ))}
    </>
  );
}
