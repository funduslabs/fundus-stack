import { type IRelationshipUpdate, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { customerPermissionObjectOf } from "../../../services/customerPermissionObjectOf.ts";
import type { IToRolePermissionUpdatesArgs } from "../interfaces/IToRolePermissionUpdatesArgs.ts";

/** The wildcards a role's permission relation holds, so that every assignee gains it. */
const WILDCARD_TYPES = ["user", "service_account"] as const;

/** The wildcard of a people-only permission, so that only the users among the assignees gain it. */
const PEOPLE_ONLY_TYPES = ["user"] as const;

/**
 * The SpiceDB changes of permissions of a role: `role#<permission>` with
 * the wildcards `user:*` and `service_account:*` (only `user:*` for a
 * people-only permission), and for a permission of a
 * customer service `customer_permission:<object>#role` with the role.
 *
 * @param input - The tenant and role, the permissions, which of them are people-only and the operation to apply.
 * @returns One update per relationship, empty when there are no permissions.
 */
export function toRolePermissionUpdates(input: IToRolePermissionUpdatesArgs): IRelationshipUpdate[] {
  const role = { type: "role", id: input.roleId };
  return input.permissionIds.flatMap((permissionId): IRelationshipUpdate[] => {
    const customerPermission = customerPermissionObjectOf({
      tenantId: input.tenantId,
      permission: permissionId,
    });
    if (customerPermission !== undefined) {
      return [
        {
          operation: input.operation,
          relationship: { resource: customerPermission, relation: "role", subject: role },
        },
      ];
    }
    const types = input.peopleOnlyIds.includes(permissionId) ? PEOPLE_ONLY_TYPES : WILDCARD_TYPES;
    return types.map((type) => ({
      operation: input.operation,
      relationship: {
        resource: role,
        relation: spiceDbPermissionNameOf(permissionId),
        subject: { type, id: "*" },
      },
    }));
  });
}
