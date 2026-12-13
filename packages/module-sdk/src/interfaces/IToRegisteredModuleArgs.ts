import type { ICheckedModule } from "./ICheckedModule.ts";
import type { IPluginFallbacks } from "./IPluginFallbacks.ts";
import type { IRegisterModuleArgs } from "./IRegisterModuleArgs.ts";

/** The arguments of `toRegisteredModule`. */
export interface IToRegisteredModuleArgs {
  /** The module that passed the checks. */
  readonly checked: ICheckedModule;
  /** The registration. */
  readonly registration: IRegisterModuleArgs;
  /** What `component` plugins show while they load and after they failed. */
  readonly fallbacks: IPluginFallbacks;
}
