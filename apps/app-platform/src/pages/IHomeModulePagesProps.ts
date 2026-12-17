import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IModuleNavigationEntry } from "../interfaces/IModuleNavigationEntry.ts";

/** The props of `HomeModulePages`. */
export interface IHomeModulePagesProps {
  /** The module the pages belong to. */
  readonly module: IHostModule;
  /** The entries of the module's navigation. */
  readonly pages: readonly IModuleNavigationEntry[];
}
