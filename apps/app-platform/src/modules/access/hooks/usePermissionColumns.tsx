import type { IPermission } from "@fundusstack/platform-sdk";
import { Code, type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of a permissions table: label with description (linking to the permission) and id.
 *
 * @returns The columns.
 */
export function usePermissionColumns(): IDataTableColumn<IPermission>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  return [
    {
      id: "name",
      skeleton: "text-with-description",
      header: i18n.fixed("orgAccess.name"),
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
    { id: "id", skeleton: "code", header: t.fixed("id"), cell: (permission) => <Code>{permission.id}</Code> },
  ];
}
