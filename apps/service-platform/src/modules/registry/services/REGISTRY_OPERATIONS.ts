import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import { queueServiceGrants } from "./queueServiceGrants.ts";

/**
 * The steps of registry that tenancy runs, for the routes and plugins to pass on.
 */
export const REGISTRY_OPERATIONS: IRegistryOperations = { queueServiceGrants } as const;
