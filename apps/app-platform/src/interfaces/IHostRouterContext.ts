import type { QueryClient } from "@tanstack/react-query";

/** The context of the host's routes; module routes add `platform`. */
export interface IHostRouterContext {
  /** The query client of the page. */
  readonly queryClient: QueryClient;
}
