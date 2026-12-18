import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RolesUpdateDocument } from "../interfaces/RolesUpdateDocument.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleChanges } from "../interfaces/RoleChanges.ts";
import { builtInRoleError } from "./builtInRoleError.ts";

/**
 * Refuses with `409` `built_in_role` a change a built-in role does not
 * allow: `owner` cannot be changed at all, `admin` and `member` keep their name.
 *
 * @param role - The role to change.
 * @param document - The update document.
 * @param changes - What the document changes.
 * @returns Nothing, or the refusal.
 */
export function assertRoleChangeAllowed(
  role: Role,
  document: RolesUpdateDocument,
  changes: RoleChanges,
): IResult<void, IRequestError> {
  const { attributes, relationships } = document.data;
  if (role.builtIn === "owner" && (attributes !== undefined || relationships !== undefined)) {
    return err(builtInRoleError("The owner role holds every permission and cannot be changed.", "/data"));
  }
  if (role.builtIn !== null && changes.name !== undefined) {
    return err(builtInRoleError("Built-in roles keep their name.", "/data/attributes/name"));
  }
  return ok(undefined);
}
