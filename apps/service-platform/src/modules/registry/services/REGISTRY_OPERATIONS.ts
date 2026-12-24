import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import { enableNewTenantProducts } from "./enableNewTenantProducts.ts";
import { queueServiceGrants } from "./queueServiceGrants.ts";

/**
 * The steps of registry that tenancy runs, for the routes and plugins to pass on.
 */
export const REGISTRY_OPERATIONS: IRegistryOperations = {
  queueServiceGrants,
  enableNewTenantProducts,
} as const;
