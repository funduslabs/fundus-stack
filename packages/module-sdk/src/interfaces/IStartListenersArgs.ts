import type { IEventBus } from "./IEventBus.ts";
import type { IModule } from "./IModule.ts";
import type { IRegistryStore } from "./IRegistryStore.ts";
import type { Platform } from "./Platform.ts";

/** The arguments of `startListeners`. */
export interface IStartListenersArgs {
  /** The event bus of the page. */
  readonly bus: IEventBus;
  /** The registered module. */
  readonly module: IModule;
  /** Its platform object, which every handler gets. */
  readonly platform: Platform;
  /** The registry, which says whether the module is enabled when an event arrives. */
  readonly store: IRegistryStore;
}
