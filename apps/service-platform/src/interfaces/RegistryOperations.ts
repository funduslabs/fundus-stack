import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../shared/interfaces/ApplicationContext.ts";

/**
 * The steps of registry that tenancy runs when it creates a tenant.
 * registry implements them (`registryOperations`); the routes and plugins
 * pass them to tenancy, which imports no other module (07 Code style § 7.8 (4)).
 */
export interface RegistryOperations {
  /** Queues the permissions of the installation's services for a new tenant. */
  readonly queueServiceGrants: (context: ApplicationContext, transaction: TenantTransaction) => Promise<void>;
}
