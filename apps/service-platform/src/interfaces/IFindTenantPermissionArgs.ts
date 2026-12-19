import type { ITenantCatalogPermissionsArgs } from "./ITenantCatalogPermissionsArgs.ts";

/**
 * Finds one permission in the catalogue of the request's tenant.
 */
export interface IFindTenantPermissionArgs extends ITenantCatalogPermissionsArgs {
  /** Permission id, e.g. `notes.edit` or `x-invoices.approve`. */
  readonly permissionId: string;
}
