import type { TenantModule } from "./TenantModule.ts";

/**
 * A module with its place in the module list.
 */
export interface PositionedModule {
  /** The module. */
  readonly module: TenantModule;
  /** Place in the list, from 0. */
  readonly position: number;
}
