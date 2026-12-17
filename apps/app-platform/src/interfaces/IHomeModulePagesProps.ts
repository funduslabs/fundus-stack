import type { IHostModule } from "./IHostModule.ts";
import type { IModuleNavigationEntry } from "./IModuleNavigationEntry.ts";

/** The props of `HomeModulePages`. */
export interface IHomeModulePagesProps {
  /** The module the pages belong to. */
  readonly module: IHostModule;
  /** The entries of the module's navigation. */
  readonly pages: readonly IModuleNavigationEntry[];
}
