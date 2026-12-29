import type { IUsageStore } from "@fundusstack/module-sdk/host";
import type { IBootedHost } from "./IBootedHost.ts";
import type { IHostModuleState } from "./IHostModuleState.ts";

/** What `watchUsagePages` needs. */
export interface IWatchUsagePagesArgs {
  /** The router of the console. */
  readonly router: IBootedHost["router"];
  /** Takes the pages. */
  readonly usage: IUsageStore;
  /** Every module of the tenant and how far the host got with it, now. */
  readonly modules: () => readonly IHostModuleState[];
  /** Whether the pages of the module with this slug are still loading. */
  readonly isLoading: (slug: string) => boolean;
}
