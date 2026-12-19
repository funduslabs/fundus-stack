import { catalogPermissions } from "./catalogPermissions.ts";
import type { IRole } from "../interfaces/IRole.ts";
import type { IToRoleArgs } from "../interfaces/IToRoleArgs.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * A stored role with its permissions; the built-in `owner` holds every
 * permission of the catalogue, products' included, and those of the
 * tenant's customer services when the input has the tenant's catalogue.
 *
 * @param input - The stored row, its permission ids and, optionally, the tenant's catalogue.
 * @returns The role.
 */
export function toRole(input: IToRoleArgs): IRole {
  return {
    ...input.row,
    permissionIds:
      input.row.builtIn === "owner"
        ? (input.catalogue ?? catalogPermissions(useProductRegistry())).map((permission) => permission.id)
        : [...input.permissionIds],
  };
}
