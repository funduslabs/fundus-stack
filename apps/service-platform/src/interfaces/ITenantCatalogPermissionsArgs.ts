import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Reads the permission catalogue of the request's tenant.
 */
export interface ITenantCatalogPermissionsArgs {
  /** The open transaction of the tenant; without one, a transaction of its own reads the catalogue. */
  readonly transaction?: ITenantTransaction;
}
