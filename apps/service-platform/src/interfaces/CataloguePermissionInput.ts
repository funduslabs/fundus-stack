import type { CatalogueInput } from "./CatalogueInput.ts";

/**
 * Finds one permission in the catalogue of the request's tenant.
 */
export interface CataloguePermissionInput extends CatalogueInput {
  /** Permission id, e.g. `notes.edit` or `x-invoices.approve`. */
  readonly permissionId: string;
}
