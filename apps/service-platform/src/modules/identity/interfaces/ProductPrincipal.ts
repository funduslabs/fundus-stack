import type { ProductCredential } from "./ProductCredential.ts";

/**
 * A product calling the platform for one tenant with its product
 * credential (client credentials grant, ADR G-0012 §5.2). It holds no
 * permission in the tenant; operations for products (licenses of its
 * product, its namespace's relationships, events) check for it.
 */
export interface ProductPrincipal {
  /** Kind of principal. */
  readonly type: "product";
  /** The product slug. */
  readonly id: string;
  /** The tenant of the credential, always the tenant of the host. */
  readonly tenantId: string;
  /** How the request was authenticated. */
  readonly credential: ProductCredential;
}
