import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { RegisteredProduct } from "../../../shared/products/index.ts";

/** The product whose permissions and relationships a tenant loses for good. */
export interface ProductAccessInput {
  /** The transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The product. */
  readonly product: RegisteredProduct;
}
