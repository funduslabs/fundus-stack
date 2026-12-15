import type { IModuleListener } from "./IModuleListener.ts";
import type { Platform } from "./Platform.ts";

/** The arguments of `IEventBus.listen`. */
export interface IListenArgs {
  /** A listener of the module, as `on` returned it. */
  readonly listener: IModuleListener;
  /** The platform object of the module, which the handler gets. */
  readonly platform: Platform;
  /** Whether the module is enabled now; events are skipped while it is not. Always by default. */
  readonly isActive?: () => boolean;
}
