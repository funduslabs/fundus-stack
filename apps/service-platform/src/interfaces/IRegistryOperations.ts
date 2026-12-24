import type { IEnableProductsArgs } from "./IEnableProductsArgs.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The steps of registry that tenancy runs when it creates a tenant.
 * registry implements them (`REGISTRY_OPERATIONS`); the routes and plugins
 * pass them to tenancy, which imports no other module (07 Code style § 7.8 (4)).
 */
export interface IRegistryOperations {
  /** Queues the permissions of the installation's services for a new tenant. */
  readonly queueServiceGrants: (transaction: ITenantTransaction) => Promise<void>;
  /** Enables products for a new tenant. */
  readonly enableNewTenantProducts: (
    transaction: ITenantTransaction,
    input: IEnableProductsArgs,
  ) => Promise<void>;
}
