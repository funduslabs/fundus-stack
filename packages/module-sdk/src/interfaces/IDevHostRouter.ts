import type { AnyRouter } from "@tanstack/react-router";

/** The current router of the development host. */
export interface IDevHostRouter {
  /** The router. */
  readonly router: AnyRouter;
  /** Counts the routers created, so a new one is mounted anew. */
  readonly key: number;
}
