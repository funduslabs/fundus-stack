import type { ProductDeletion } from "./ProductDeletion.ts";

/** A product deletion with the tenant it belongs to, as the workers see all of them. */
export interface TenantProductDeletion extends ProductDeletion {
  /** The tenant. */
  readonly tenantId: string;
}
