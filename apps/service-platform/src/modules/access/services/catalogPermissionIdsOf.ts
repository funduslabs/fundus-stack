import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import type { CatalogueEntriesInput } from "../interfaces/CatalogueEntriesInput.ts";
import { validationError } from "./validationError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The permission ids of a role's `relationships.permissions`, each a
 * permission of the tenant's catalogue (`422` with the entry's pointer),
 * without duplicates.
 */
export async function catalogPermissionIdsOf(
  context: RequestContext,
  input: CatalogueEntriesInput,
): Promise<string[]> {
  const known = new Set(
    orThrowHttpError(await tenantCatalogPermissions(context, input)).map((permission) => permission.id),
  );
  input.entries.forEach((entry, index) => {
    if (!known.has(entry.id)) {
      throw validationError(
        "The permission does not exist.",
        `/data/relationships/permissions/data/${index}`,
      );
    }
  });
  return [...new Set(input.entries.map((entry) => entry.id))].toSorted();
}
