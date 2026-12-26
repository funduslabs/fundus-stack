import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IRole } from "../../../interfaces/IRole.ts";
import { toRolePermissionUpdates } from "./toRolePermissionUpdates.ts";

/**
 * The SpiceDB relationships of a new role: its tenant both ways
 * (`role#tenant`, `tenant#role`), its permissions, and for the built-in
 * `member` the assignee `user:*`; `peopleOnlyIds` names the permissions it
 * grants only to users. The built-in `owner` is the relation
 * `tenant#owner` and has none.
 *
 * @param role - The new role, with its tenant, built-in kind and permissions.
 * @param peopleOnlyIds - The ids of the permissions that may be granted to users only.
 * @returns The `touch` updates, empty for the built-in `owner`.
 */
export function toNewRoleUpdates(role: IRole, peopleOnlyIds: readonly string[]): IRelationshipUpdate[] {
  if (role.builtIn === "owner") return [];
  const resource = { type: "role", id: role.id };
  const tenant = { type: "tenant", id: role.tenantId };
  return [
    { operation: "touch", relationship: { resource, relation: "tenant", subject: tenant } },
    { operation: "touch", relationship: { resource: tenant, relation: "role", subject: resource } },
    ...(role.builtIn === "member"
      ? [
          {
            operation: "touch" as const,
            relationship: { resource, relation: "assignee", subject: { type: "user", id: "*" } },
          },
        ]
      : []),
    ...toRolePermissionUpdates({
      tenantId: role.tenantId,
      roleId: role.id,
      permissionIds: role.permissionIds,
      peopleOnlyIds,
      operation: "touch",
    }),
  ];
}
