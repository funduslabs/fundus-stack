import type { IProductDeletion } from "./IProductDeletion.ts";

/** A product deletion with the tenant it belongs to, as the workers see all of them. */
export interface ITenantProductDeletion extends IProductDeletion {
  /** The tenant. */
  readonly tenantId: string;
}
