import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IIdentityOperations } from "../../../interfaces/IIdentityOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";

/**
 * The steps of other modules that creating and handing over a demo run,
 * passed in by the routes.
 */
export interface IDemoOperations {
  /** The steps of directory. */
  readonly directory: IDirectoryOperations;
  /** The writes of access. */
  readonly access: IAccessOperations;
  /** The steps of registry. */
  readonly registry: IRegistryOperations;
  /** The step of identity. */
  readonly identity: IIdentityOperations;
}
