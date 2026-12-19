import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import type { IPlatformConfig } from "../../../interfaces/IPlatformConfig.ts";

/**
 * The section `platform.setup` to create the tenant from.
 */
export interface ICreateSetupTenantArgs {
  /** The section. */
  readonly setup: NonNullable<IPlatformConfig["setup"]>;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: IAccessOperations;
  /** The steps of registry, passed in by the route or plugin. */
  readonly registry: IRegistryOperations;
}
