import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * Reads the permission catalogue of the request's tenant.
 */
export interface CatalogueInput {
  /** The open transaction of the tenant; without one, a transaction of its own reads the catalogue. */
  readonly transaction?: TenantTransaction;
}
