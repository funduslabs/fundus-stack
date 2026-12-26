import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IModule } from "./IModule.ts";
import type { IPluginProblem } from "./IPluginProblem.ts";
import type { IPluginRegistryContext } from "./IPluginRegistryContext.ts";
import type { IPluginSource } from "./IPluginSource.ts";
import type { IRegisterModuleArgs } from "./IRegisterModuleArgs.ts";

/** The registry of plugins of the host. */
export interface IPluginRegistry extends IPluginSource {
  /**
   * Checks a module and registers its plugins. A module that fails a check is
   * defective and completely off: the result is the problem.
   */
  register(args: IRegisterModuleArgs): Promise<IResult<IModule, IPluginProblem>>;
  /** Runs `isEnabled` of every module and plugin again, for example when the permissions changed. */
  setContext(context: IPluginRegistryContext): void;
  /** Every current problem: defective modules, ignored plugins and conflicts. */
  problems(): readonly IPluginProblem[];
}
