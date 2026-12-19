import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { ILoadRolesArgs } from "../interfaces/ILoadRolesArgs.ts";
import type { IRole } from "../interfaces/IRole.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { toRole } from "./toRole.ts";
import { findRolePermissionIds } from "../repositories/findRolePermissionIds.ts";

/**
 * Completes stored roles with their permissions, in the same order; the
 * built-in `owner` with the whole catalogue of the tenant.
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
