import type { IUsageStore } from "@fundusstack/module-sdk/host";
import type { IBootedHost } from "./IBootedHost.ts";

/** What `watchUsagePages` needs. */
export interface IWatchUsagePagesArgs {
  /** The router of the console. */
  readonly router: IBootedHost["router"];
  /** Takes the pages. */
  readonly usage: IUsageStore;
  /** Whether a module has this slug. */
  readonly isModule: (slug: string) => boolean;
  /** Whether the pages of the module with this slug are still loading. */
  readonly isLoading: (slug: string) => boolean;
}
