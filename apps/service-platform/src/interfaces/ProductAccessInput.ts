import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { RegisteredProduct } from "../shared/products/interfaces/RegisteredProduct.ts";

/** The product whose permissions and relationships a tenant loses for good. */
export interface ProductAccessInput {
  /** The transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The product. */
  readonly product: RegisteredProduct;
}
