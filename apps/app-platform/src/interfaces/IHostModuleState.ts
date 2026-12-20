import type { Platform } from "@fundusstack/module-sdk";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostModuleStatus } from "./IHostModuleStatus.ts";

/** A module of the tenant and how far the host got with it. */
export interface IHostModuleState {
  /** The module. */
  readonly module: IHostModule;
  /** How far the host got with it. */
  readonly status: IHostModuleStatus;
  /** Why a module is unavailable or defective, in English, for the administration. */
  readonly reason?: string;
  /** The module's platform object, which its plugins and pages get; once it is `ready`. */
  readonly platform?: Platform;
  /** The module's configuration as it arrived, once it is `ready`: the checks of the administration register it again. */
  readonly configuration?: unknown;
}
