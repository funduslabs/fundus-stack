import { type RelationshipUpdate, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { RolePermissionUpdatesInput } from "../interfaces/RolePermissionUpdatesInput.ts";

/** The wildcards a role's permission relation holds, so that every assignee gains it. */
const WILDCARD_TYPES = ["user", "service_account"] as const;

/**
 * The SpiceDB changes of permissions of a role: `role#<permission>` with
 * the wildcards `user:*` and `service_account:*`.
 */
export function toRolePermissionUpdates(input: RolePermissionUpdatesInput): RelationshipUpdate[] {
  return input.permissionIds.flatMap((permissionId) =>
    WILDCARD_TYPES.map((type) => ({
      operation: input.operation,
      relationship: {
        resource: { type: "role", id: input.roleId },
        relation: spiceDbPermissionNameOf(permissionId),
        subject: { type, id: "*" },
      },
    })),
  );
}
