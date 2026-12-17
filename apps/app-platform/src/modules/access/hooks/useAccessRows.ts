import { useOrganizationLinkage } from "../../../hooks/useOrganizationLinkage.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { accessPathOf } from "../services/accessPathOf.ts";
import { useAllPermissions } from "./useAllPermissions.ts";
import { useAllRoles } from "./useAllRoles.ts";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";
import type { IAccessRows } from "../interfaces/IAccessRows.ts";
import { accessRowOf } from "../services/accessRowOf.ts";
import { accessRowsOf } from "../services/accessRowsOf.ts";
import { namespaceOf } from "../services/namespaceOf.ts";
import { useNamespaceName } from "./useNamespaceName.ts";

/**
 * The roles and permissions given to a subject directly (not through its
 * teams), named from the organisation's catalogue.
 *
 * @param subject The user, team or service account.
 * @returns The rows of its roles and of its permissions.
 */
export function useAccessRows(subject: IPrincipalReference): Readonly<Record<IAccessKind, IAccessRows>> {
  const roles = useOrganizationLinkage(accessPathOf({ subject, kind: "roles" }));
  const permissions = useOrganizationLinkage(accessPathOf({ subject, kind: "permissions" }));
  const allRoles = useAllRoles();
  const allPermissions = useAllPermissions();
  const namespaceName = useNamespaceName();
  const roleRows = (roles.data ?? []).map((linkage) => {
    const role = allRoles.data?.find((candidate) => candidate.id === linkage.id);
    return accessRowOf(linkage, role?.name ?? linkage.id, role?.description ?? "");
  });
  const permissionRows = (permissions.data ?? []).map((linkage) => {
    const permission = allPermissions.data?.find((candidate) => candidate.id === linkage.id);
    const namespace = namespaceOf(permission ?? linkage);
    return accessRowOf(linkage, permission?.name ?? linkage.id, namespaceName(namespace));
  });
  return { roles: accessRowsOf(roles, roleRows), permissions: accessRowsOf(permissions, permissionRows) };
}
