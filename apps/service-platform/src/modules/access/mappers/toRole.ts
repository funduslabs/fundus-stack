import { catalogPermissions } from "../../../shared/authorization/index.ts";
import type { RegistryContext } from "../../../shared/products/index.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleRowInput } from "../interfaces/RoleRowInput.ts";

/**
 * A stored role with its permissions; the built-in `owner` holds every
 * permission of the catalogue, products' included.
 */
export function toRole(context: RegistryContext, input: RoleRowInput): Role {
  return {
    ...input.row,
    permissionIds:
      input.row.builtIn === "owner"
        ? catalogPermissions(context).map((permission) => permission.id)
        : [...input.permissionIds],
  };
}
