import type { IHostModuleState } from "./IHostModuleState.ts";
import type { IModuleHost } from "./IModuleHost.ts";

/** The states of the modules of the page, and who is told when one changes. */
export interface IModuleStates extends Pick<IModuleHost, "states" | "subscribe"> {
  /** Sets the state of a module and tells every listener. */
  readonly update: (slug: string, next: Omit<IHostModuleState, "module">) => void;
}
