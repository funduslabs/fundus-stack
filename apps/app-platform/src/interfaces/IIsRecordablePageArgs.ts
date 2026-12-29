import type { AnyRoute } from "@tanstack/react-router";
import type { IHostModuleState } from "./IHostModuleState.ts";

/** What `isRecordablePage` decides on. */
export interface IIsRecordablePageArgs {
  /** The routes that match the address, from the root to the page. */
  readonly routes: readonly Pick<AnyRoute, "fullPath" | "options">[];
  /** Every module of the tenant and how far the host got with it. */
  readonly modules: readonly IHostModuleState[];
}
