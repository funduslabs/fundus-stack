import type { QueryClient } from "@tanstack/react-query";
import type { RouterHistory } from "@tanstack/react-router";
import type { IHostModuleRoutes } from "./IHostModuleRoutes.ts";

/** What `createHostRouter` needs. */
export interface ICreateHostRouterArgs {
  /** The query client of the page, in the context of every route. */
  readonly queryClient: QueryClient;
  /** The modules to mount at once; `mountModules` changes them later. */
  readonly modules?: readonly IHostModuleRoutes[];
  /** Browser history by default; tests pass a memory history. */
  readonly history?: RouterHistory;
}
