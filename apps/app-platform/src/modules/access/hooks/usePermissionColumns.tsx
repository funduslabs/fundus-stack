import type { Permission } from "@fundusstack/platform-sdk";
import { Code, type IDataTableColumn, Link, TableCellText } from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The columns of a permissions table: label with description (linking to the permission) and id.
 *
 * @returns The columns.
 */
export function usePermissionColumns(): IDataTableColumn<Permission>[] {
  const { i18n } = useHost();
  return [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (permission) => (
        <TableCellText
          title={
            <Link asChild>
              <RouterLink to={`/organization/permissions/${encodeURIComponent(permission.id)}`}>
                {permission.name ?? permission.id}
              </RouterLink>
            </Link>
          }
          description={permission.description}
        />
      ),
    },
    { id: "id", header: i18n.t("orgAccess.id"), cell: (permission) => <Code>{permission.id}</Code> },
  ];
}
