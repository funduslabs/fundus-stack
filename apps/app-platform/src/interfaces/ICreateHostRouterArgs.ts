import type { IUsageStore } from "@fundusstack/module-sdk/host";
import type { QueryClient } from "@tanstack/react-query";
import type { RouterHistory } from "@tanstack/react-router";
import type { IHostModuleRoutes } from "./IHostModuleRoutes.ts";

/** What `createHostRouter` needs. */
export interface ICreateHostRouterArgs {
  /** The query client of the page, in the context of every route. */
  readonly queryClient: QueryClient;
  /** The modules to mount at once; `mountModules` changes them later. */
  readonly modules?: readonly IHostModuleRoutes[];
  /** Gets the error of a page that failed to load or crashed. */
  readonly usage?: IUsageStore;
  /** Browser history by default; tests pass a memory history. */
  readonly history?: RouterHistory | undefined;
}
