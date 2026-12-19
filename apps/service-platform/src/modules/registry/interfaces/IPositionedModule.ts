import type { ITenantModule } from "./ITenantModule.ts";

/**
 * A module with its place in the module list.
 */
export interface IPositionedModule {
  /** The module. */
  readonly module: ITenantModule;
  /** Place in the list, from 0. */
  readonly position: number;
}
