import type { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** What `createModulePagesRouter` returns. */
export interface IModulePagesRouter {
  /** The router with the module's pages below `/<slug>`, in memory. */
  readonly router: AnyRouter;
  /** The query client in its context. */
  readonly queryClient: QueryClient;
  /** The test platform the module is registered in. */
  readonly test: ITestPlatform;
}
