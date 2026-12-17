import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";

/**
 * The steps of other modules that the first start runs when it creates the tenant of `platform.setup`.
 */
export interface ApplySetupInput {
  /** The steps of directory, passed in by the plugin. */
  readonly directory: DirectoryOperations;
  /** The writes of access, passed in by the plugin. */
  readonly access: AccessOperations;
  /** The steps of registry, passed in by the plugin. */
  readonly registry: RegistryOperations;
}
