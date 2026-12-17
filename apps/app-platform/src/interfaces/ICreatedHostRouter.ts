import type { createRouter } from "@tanstack/react-router";
import type { rootRoute } from "../routes/rootRoute.tsx";
import type { IRefusedModule } from "./IRefusedModule.ts";

/** The router of the console, as `createHostRouter` created it. */
export interface ICreatedHostRouter {
  /** The router. */
  readonly router: ReturnType<typeof createRouter<typeof rootRoute>>;
  /** The modules whose pages the router refused. */
  readonly refused: readonly IRefusedModule[];
}
