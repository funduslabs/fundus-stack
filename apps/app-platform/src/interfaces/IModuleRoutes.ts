import type { AnyRoute } from "@tanstack/react-router";
import type { IRefusedModule } from "./IRefusedModule.ts";

/** The `/<slug>` routes of the modules, and the modules whose pages were refused. */
export interface IModuleRoutes {
  /** One route per module, in the order of the modules. */
  readonly routes: readonly AnyRoute[];
  /** The modules whose pages were refused; they show as defective. */
  readonly refused: readonly IRefusedModule[];
}
