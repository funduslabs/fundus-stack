import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";

/**
 * The steps of other modules that the first start runs when it creates the tenant of `platform.setup`.
 */
export interface IApplySetupArgs {
  /** The steps of directory, passed in by the plugin. */
  readonly directory: IDirectoryOperations;
  /** The writes of access, passed in by the plugin. */
  readonly access: IAccessOperations;
  /** The steps of registry, passed in by the plugin. */
  readonly registry: IRegistryOperations;
}
