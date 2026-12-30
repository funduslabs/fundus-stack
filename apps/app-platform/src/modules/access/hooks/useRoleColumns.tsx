import type { IRole } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { TimeAgo } from "../../../components/TimeAgo.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { RoleAssignees } from "../components/RoleAssignees.tsx";
import { RoleName } from "../components/RoleName.tsx";
import { RolePermissionCount } from "../components/RolePermissionCount.tsx";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of the roles table: name with description (linking to the role), its permissions, who holds it
 * and when its name, description or permissions last changed.
 * The other columns have fixed widths, so the columns stay in place while the user searches.
 *
 * @param search The searched text, marked in the name and the description.
 * @returns The columns.
 */
export function useRoleColumns(search: string): IDataTableColumn<IRole>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  return [
    {
      id: "name",
      skeleton: "text-with-description",
      header: i18n.fixed("orgAccess.name"),
      // Takes all the width the other columns leave; longer texts are cut off instead of widening it.
      className: "max-w-64 md:max-w-0",
      cell: (role) => <RoleName role={role} search={search} />,
    },
    {
      id: "permissions",
      skeleton: "badge",
      header: t.fixed("rolesPermissions"),
      width: "8rem",
      cell: (role) => <RolePermissionCount role={role} />,
    },
    {
      id: "assignees",
      skeleton: "badges",
      header: t.fixed("rolesAssignees"),
      width: "13rem",
      cell: (role) => <RoleAssignees role={role} />,
    },
    {
      id: "edited",
      header: t.fixed("rolesEdited"),
      width: "8.5rem",
      cell: (role) => <TimeAgo timestamp={role.updatedAt} />,
    },
  ];
}
