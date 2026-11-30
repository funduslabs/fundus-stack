import type { LinkageEntry } from "../interfaces/LinkageEntry.ts";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import { validationError } from "./validationError.ts";

/**
 * The permission ids of a role's `relationships.permissions`, each a
 * permission of the catalogue (`422` with the entry's pointer), without
 * duplicates.
 */
export function catalogPermissionIdsOf(entries: readonly LinkageEntry[]): string[] {
  entries.forEach((entry, index) => {
    if (findCatalogPermission(entry.id) === undefined) {
      throw validationError(
        "The permission does not exist.",
        `/data/relationships/permissions/data/${index}`,
      );
    }
  });
  return [...new Set(entries.map((entry) => entry.id))].toSorted();
}
