import type { IPluginRegistry } from "@fundusstack/module-sdk/host";
import type { ICheckedModule } from "./ICheckedModule.ts";
import type { IHostModuleState } from "./IHostModuleState.ts";
import type { IModuleCheck } from "./IModuleCheck.ts";

/** The modules of the page: the registry of their plugins and how far the host got with each. */
export interface IModuleHost {
  /** The registry of plugins that `usePlugin` reads; it keeps the problems of the checks. */
  readonly registry: IPluginRegistry;
  /** Every module of the tenant in the order of the list; a new array after every change. */
  readonly states: () => readonly IHostModuleState[];
  /** Calls `listener` after every change of `states`; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Settles once every module has loaded or failed. */
  readonly settled: Promise<void>;
  /** Makes a ready module defective, e.g. when its pages break the route tree. */
  readonly refuse: (slug: string, reason: string) => void;
  /** Runs the checks of a customer module before it is switched on, without changing the page. */
  readonly check: (module: ICheckedModule) => Promise<IModuleCheck>;
}
