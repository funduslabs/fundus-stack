import type { IHostModule } from "../interfaces/IHostModule.ts";

/** The props of `HomeModuleList`. */
export interface IHomeModuleListProps {
  /** The modules the user can open, in their order. */
  readonly modules: readonly IHostModule[];
}
