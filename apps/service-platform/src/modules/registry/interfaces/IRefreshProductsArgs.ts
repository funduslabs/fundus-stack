import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ISecretsOperations } from "../../../interfaces/ISecretsOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * What `refreshProducts` needs of other modules to delete what the
 * tenants hold of a removed product.
 */
export interface IRefreshProductsArgs {
  /** The writes of access, passed in by the plugin. */
  readonly access: IAccessOperations;
  /** The writes of the secret store, passed in by the plugin. */
  readonly secrets: ISecretsOperations;
  /**
   * Tells whether the tenant of the transaction may still be written, and
   * holds it until the transaction ends.
   */
  readonly isTenantChangeable: (transaction: ITenantTransaction) => Promise<boolean>;
}
