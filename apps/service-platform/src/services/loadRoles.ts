import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { ILoadRolesArgs } from "../interfaces/ILoadRolesArgs.ts";
import type { IRole } from "../interfaces/IRole.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { toRole } from "./toRole.ts";
import { findRolePermissionIds } from "../repositories/findRolePermissionIds.ts";

/**
 * Completes stored roles with their permissions, in the same order; the
 * built-in `owner` with the whole catalogue of the tenant.
 *
 * @param context - The request context with the tenant.
 * @param input - The transaction and the stored rows of the roles.
 * @returns The roles, or the error of reading the catalogue.
 */
export async function loadRoles(
  context: IRequestContext,
  input: ILoadRolesArgs,
): Promise<IResult<IRole[], IRequestError>> {
  const permissions = await findRolePermissionIds(input.transaction, {
    roleIds: input.rows.map((row) => row.id),
  });
  const catalogue = input.rows.some((row) => row.builtIn === "owner")
    ? await tenantCatalogPermissions(context, { transaction: input.transaction })
    : undefined;
  if (catalogue !== undefined && !catalogue.isOk) return catalogue;
  return ok(
    input.rows.map((row) =>
      toRole({
        row,
        permissionIds: permissions.get(row.id) ?? [],
        ...(catalogue === undefined ? {} : { catalogue: catalogue.value }),
      }),
    ),
  );
}
