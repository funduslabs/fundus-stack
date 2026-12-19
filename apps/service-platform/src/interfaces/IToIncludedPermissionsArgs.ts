import type { ITenantCatalogPermissionsArgs } from "./ITenantCatalogPermissionsArgs.ts";

/**
 * Permissions of the tenant's catalogue to include in a document.
 */
export interface IToIncludedPermissionsArgs extends ITenantCatalogPermissionsArgs {
  /** Their ids, duplicates allowed. */
  readonly permissionIds: readonly string[];
}
