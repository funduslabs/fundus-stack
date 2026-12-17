import type { IHostModule } from "./IHostModule.ts";
import type { IHostModuleStatus } from "./IHostModuleStatus.ts";

/** Props of `ModuleStatusPage`. */
export interface IModuleStatusPageProps {
  /** The module. */
  readonly module: IHostModule;
  /** How far the host got with it. */
  readonly status: IHostModuleStatus;
}
