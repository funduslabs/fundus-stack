import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRolesUpdateDocument } from "../interfaces/IRolesUpdateDocument.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { IRoleChanges } from "../interfaces/IRoleChanges.ts";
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
  role: IRole,
  document: IRolesUpdateDocument,
  changes: IRoleChanges,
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
