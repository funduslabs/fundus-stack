import type { IRole } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { RoleKindBadge } from "../components/RoleKindBadge.tsx";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of the roles table: name with description (linking to the role) and kind.
 *
 * @returns The columns.
 */
export function useRoleColumns(): IDataTableColumn<IRole>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  return [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (role) => (
        <TableCellText
          title={
            <Link asChild>
              <RouterLink to={`/organization/roles/${encodeURIComponent(role.id)}`}>
                {role.name ?? role.id}
              </RouterLink>
            </Link>
          }
          description={role.description}
        />
      ),
    },
    { id: "kind", header: t("rolesKind"), cell: (role) => <RoleKindBadge role={role} /> },
  ];
}
