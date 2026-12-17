import { catalogPermissions } from "../shared/authorization/catalogPermissions.ts";
import type { RegistryContext } from "../shared/products/interfaces/RegistryContext.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleRowInput } from "../interfaces/RoleRowInput.ts";

/**
 * A stored role with its permissions; the built-in `owner` holds every
 * permission of the catalogue, products' included, and those of the
 * tenant's customer services when the input has the tenant's catalogue.
 */
export function toRole(context: RegistryContext, input: RoleRowInput): Role {
  return {
    ...input.row,
    permissionIds:
      input.row.builtIn === "owner"
        ? (input.catalogue ?? catalogPermissions(context)).map((permission) => permission.id)
        : [...input.permissionIds],
  };
}
