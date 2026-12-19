import type { ILocalModuleChanges } from "./ILocalModuleChanges.ts";

/**
 * Changes to write to one local module.
 */
export interface IUpdateLocalModuleRowArgs {
  /** The user the module belongs to. */
  readonly userId: string;
  /** Id of the local module. */
  readonly localModuleId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: ILocalModuleChanges;
}
