import type { RolesUpdateDocument } from "../../../generated/interfaces/RolesUpdateDocument.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleChanges } from "../interfaces/RoleChanges.ts";
import { builtInRoleError } from "./builtInRoleError.ts";

/**
 * Throws `409` `built_in_role` for a change a built-in role does not allow:
 * `owner` cannot be changed at all, `admin` and `member` keep their name.
 */
export function assertRoleChangeAllowed(
  role: Role,
  document: RolesUpdateDocument,
  changes: RoleChanges,
): void {
  const { attributes, relationships } = document.data;
  if (role.builtIn === "owner" && (attributes !== undefined || relationships !== undefined)) {
    throw builtInRoleError("The owner role holds every permission and cannot be changed.", "/data");
  }
  if (role.builtIn !== null && changes.name !== undefined) {
    throw builtInRoleError("Built-in roles keep their name.", "/data/attributes/name");
  }
}
