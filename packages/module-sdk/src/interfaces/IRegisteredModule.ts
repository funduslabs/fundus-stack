import type { IModule } from "./IModule.ts";
import type { IRegisteredPlugin } from "./IRegisteredPlugin.ts";

/** A checked module in the registry. */
export interface IRegisteredModule {
  /** The module configuration. */
  readonly module: IModule;
  /** The index of the module in the list of the platform. */
  readonly position: number;
  /** Whether its `isEnabled` is true for the current user. */
  readonly isEnabled: boolean;
  /** Its plugins, in the order of its configuration. */
  readonly plugins: readonly IRegisteredPlugin[];
}
