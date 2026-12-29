import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IRole } from "../interfaces/IRole.ts";
import { roleSchema } from "../schemas/roleSchema.ts";
import { fieldOf } from "./fieldOf.ts";
import { toResource } from "./toResource.ts";

/**
 * A `roles` resource object as a role, with the ids of its `permissions` relationship when linked.
 *
 * @param value - The resource object of the answer, not yet checked.
 * @param operation - The operation that was answered, named in the error for a malformed object.
 * @returns The role, or the error for an object that is not a role.
 */
export function toRole(value: unknown, operation: string): IResult<IRole, IApiError> {
  const role = toResource(value, { operation, type: "roles", schema: roleSchema });
  if (!role.isOk) return role;
  const permissionIds = permissionIdsOf(value);
  return ok(permissionIds === undefined ? role.value : { ...role.value, permissionIds });
}

/** The ids of `relationships.permissions.data`, if the answer holds them. */
function permissionIdsOf(value: unknown): readonly string[] | undefined {
  const linkage = fieldOf(fieldOf(fieldOf(value, "relationships"), "permissions"), "data");
  if (!Array.isArray(linkage)) return undefined;
  return linkage.map((entry: unknown) => fieldOf(entry, "id")).filter((id) => typeof id === "string");
}
