import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import type { ICatalogPermissionIdsOfArgs } from "../interfaces/ICatalogPermissionIdsOfArgs.ts";
import { validationError } from "./validationError.ts";

/**
 * The permission ids of a role's `relationships.permissions`, each a
 * permission of the tenant's catalogue (`422` with the entry's pointer),
 * without duplicates.
 *
 * @param context - The request.
 * @param input - The linkage entries and the transaction.
 * @returns The sorted ids, or the `422` of the first unknown entry.
 */
export async function catalogPermissionIdsOf(
  context: IRequestContext,
  input: ICatalogPermissionIdsOfArgs,
): Promise<IResult<string[], IRequestError>> {
  const catalogue = await tenantCatalogPermissions(context, input);
  if (!catalogue.isOk) return catalogue;
  const known = new Set(catalogue.value.map((permission) => permission.id));
  const unknown = input.entries.findIndex((entry) => !known.has(entry.id));
  if (unknown !== -1) {
    return err(
      validationError("The permission does not exist.", `/data/relationships/permissions/data/${unknown}`),
    );
  }
  return ok([...new Set(input.entries.map((entry) => entry.id))].toSorted());
}
