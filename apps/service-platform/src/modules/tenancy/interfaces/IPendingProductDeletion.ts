import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantProductDeletion } from "../../../interfaces/ITenantProductDeletion.ts";

/** The data of a disabled product that waits to be deleted, with the tenant it belongs to. */
export interface IPendingProductDeletion {
  /** The pending deletion. */
  readonly deletion: ITenantProductDeletion;
  /** The tenant of the product. */
  readonly tenant: ITenant;
}
