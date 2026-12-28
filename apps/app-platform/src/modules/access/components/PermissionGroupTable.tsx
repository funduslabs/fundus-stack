import type { IPermission } from "@fundusstack/platform-sdk";
import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useNamespaceName } from "../../../hooks/useNamespaceName.ts";
import type { IPermissionGroupTableProps } from "../interfaces/IPermissionGroupTableProps.ts";
import { usePermissionColumns } from "../hooks/usePermissionColumns.tsx";

/**
 * The permissions of one namespace in a section of the catalogue; a row opens its permission.
 *
 * @param props The namespace and its permissions.
 * @returns The section.
 */
export function PermissionGroupTable({ group }: IPermissionGroupTableProps): JSX.Element {
  const navigate = useNavigate();
  const namespaceName = useNamespaceName();
  const columns = usePermissionColumns();
  function handleRowClick(permission: IPermission): void {
    void navigate({ to: `/organization/permissions/${encodeURIComponent(permission.id)}` });
  }
  return (
    <PageSection title={namespaceName(group.namespace)}>
      <DataTable
        caption={namespaceName(group.namespace)}
        columns={columns}
        rows={group.permissions}
        getRowId={(permission) => permission.id}
        onRowClick={handleRowClick}
      />
    </PageSection>
  );
}
