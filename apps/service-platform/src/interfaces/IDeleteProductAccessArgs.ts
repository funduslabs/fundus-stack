import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IRegisteredProduct } from "./IRegisteredProduct.ts";

/** The product whose permissions and relationships a tenant loses for good. */
export interface IDeleteProductAccessArgs {
  /** The transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The product. */
  readonly product: IRegisteredProduct;
}
