import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";
import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";

/**
 * The section `platform.setup` to create the tenant from.
 */
export interface CreateSetupTenantInput {
  /** The section. */
  readonly setup: NonNullable<PlatformConfig["setup"]>;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: AccessOperations;
  /** The steps of registry, passed in by the route or plugin. */
  readonly registry: RegistryOperations;
}
