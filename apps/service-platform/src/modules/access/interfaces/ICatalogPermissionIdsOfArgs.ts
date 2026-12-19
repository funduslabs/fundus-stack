import type { ITenantCatalogPermissionsArgs } from "../../../interfaces/ITenantCatalogPermissionsArgs.ts";
import type { ILinkageEntry } from "../../../interfaces/ILinkageEntry.ts";

/**
 * The `relationships.permissions` of a role, to check against the tenant's catalogue.
 */
export interface ICatalogPermissionIdsOfArgs extends ITenantCatalogPermissionsArgs {
  /** The linkage entries, in document order. */
  readonly entries: readonly ILinkageEntry[];
}
