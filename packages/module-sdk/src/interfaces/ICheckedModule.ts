import type { IEnabledFlags } from "./IEnabledFlags.ts";
import type { IModule } from "./IModule.ts";

/** A module that passed every check of the host. */
export interface ICheckedModule {
  /** The module configuration. */
  readonly module: IModule;
  /** The validated `meta` of each plugin, in the order of the configuration. */
  readonly metas: readonly unknown[];
  /** The results of `isEnabled` for the current user. */
  readonly flags: IEnabledFlags;
}
