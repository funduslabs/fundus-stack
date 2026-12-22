import type { IRemoveAccessOfPrincipalArgs } from "./IRemoveAccessOfPrincipalArgs.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The steps of the secret store that tenancy runs when it deletes the data
 * of a disabled product, and registry when a product was removed. secrets implements them (`SECRETS_OPERATIONS`); the
 * plugin passes them on, since no module imports another (07 Code style
 * § 7.8 (4)).
 */
export interface ISecretsOperations {
  /** Ends the rights a principal has on folders, and the bindings of a service account. */
  readonly removeAccessOfPrincipal: (
    transaction: ITenantTransaction,
    input: IRemoveAccessOfPrincipalArgs,
  ) => Promise<void>;
}
