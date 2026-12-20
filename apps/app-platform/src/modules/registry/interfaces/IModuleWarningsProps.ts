import type { IModuleWarning } from "./IModuleWarning.ts";

/** Props of `ModuleWarnings`. */
export interface IModuleWarningsProps {
  /** The warnings to show. */
  readonly warnings: readonly IModuleWarning[];
}
