import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";
import { queueServiceGrants } from "./queueServiceGrants.ts";

/**
 * The steps of registry that tenancy runs, for the routes and plugins to pass on.
 */
export const registryOperations: RegistryOperations = { queueServiceGrants } as const;
