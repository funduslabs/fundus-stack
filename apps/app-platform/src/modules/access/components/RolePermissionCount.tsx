import type { JSX } from "react";
import { PermissionOverview } from "../../../components/PermissionOverview.tsx";
import { PermissionTag } from "../../../components/PermissionTag.tsx";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import { heldPermissionsOf } from "../../../services/heldPermissionsOf.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRolePermissionCountProps } from "../interfaces/IRolePermissionCountProps.ts";
import { holdsEveryPermission } from "../services/holdsEveryPermission.ts";

/**
 * How many permissions a role confers, or that it confers all, as a tag that opens a panel with them.
 *
 * @param props The role, as the list of roles reads it, and whether the tag says what it counts.
 * @returns The content of the cell.
 */
export function RolePermissionCount({ role, isLabelled }: IRolePermissionCountProps): JSX.Element {
  const t = useAccessText();
  const catalogue = useAllPermissions();
  const { permissionIds = [] } = role;
  if (permissionIds.length === 0)
    return <span className="whitespace-nowrap text-fg-muted">{t.fixed("rolesPermissionsNone")}</span>;
  return (
    <PermissionTag
      isLabelled={isLabelled}
      count={permissionIds.length}
      isEvery={holdsEveryPermission(role, catalogue.data)}
    >
      <PermissionOverview permissions={heldPermissionsOf(permissionIds, catalogue.data)} />
    </PermissionTag>
  );
}
