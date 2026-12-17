import type { Platform } from "@fundusstack/module-sdk";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostModuleStatus } from "./IHostModuleStatus.ts";

/** What the router mounts for one module of the tenant. */
export interface IHostModuleRoutes {
  /** The module. */
  readonly module: IHostModule;
  /** `ready` with its pages; any other status shows a page that says so at `/<slug>`. */
  readonly status: IHostModuleStatus;
  /** Only `ready`: the module's platform object. */
  readonly platform?: Platform;
  /**
   * Only `ready`: the loaded values of its plugins of `platform.routes`, of
   * every plugin that was ever enabled on this page; none means no pages.
   */
  readonly pages?: readonly unknown[];
}
