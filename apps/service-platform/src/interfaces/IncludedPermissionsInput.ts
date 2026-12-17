import type { CatalogueInput } from "./CatalogueInput.ts";

/**
 * Permissions of the tenant's catalogue to include in a document.
 */
export interface IncludedPermissionsInput extends CatalogueInput {
  /** Their ids, duplicates allowed. */
  readonly permissionIds: readonly string[];
}
