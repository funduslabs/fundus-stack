import type { ICreatePluginRegistryArgs } from "./ICreatePluginRegistryArgs.ts";
import type { IIsEnabledContext } from "./IIsEnabledContext.ts";
import type { IPluginFallbacks } from "./IPluginFallbacks.ts";
import type { IRegistryStore } from "./IRegistryStore.ts";

/** What the parts of one `createPluginRegistry` share: its arguments, the fallbacks, the store and the current user. */
export interface IPluginRegistryInternals {
  /** The arguments of `createPluginRegistry`. */
  readonly args: ICreatePluginRegistryArgs;
  /** The fallbacks of `args`, each with its default. */
  readonly fallbacks: IPluginFallbacks;
  /** The state of the registry. */
  readonly store: IRegistryStore;
  /** What `isEnabled` decides on now; it changes with `setContext`. */
  readonly currentContext: () => IIsEnabledContext;
}
