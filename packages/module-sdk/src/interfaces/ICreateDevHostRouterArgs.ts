import type { QueryClient } from "@tanstack/react-query";
import type { ILoadedDevHostModule } from "./ILoadedDevHostModule.ts";

/** The arguments of `createDevHostRouter`. */
export interface ICreateDevHostRouterArgs {
  /** The module of the development host, loaded and checked. */
  readonly loaded: ILoadedDevHostModule;
  /** The loaded values of the module's enabled `platformRoutes` plugins, unchecked. */
  readonly pages: readonly unknown[];
  /** The query client of the router context. */
  readonly queryClient: QueryClient;
  /** Why the pages could not be loaded. */
  readonly pagesError?: string;
}
