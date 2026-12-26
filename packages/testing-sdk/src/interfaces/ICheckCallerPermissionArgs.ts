import type { IFakeCaller } from "./IFakeCaller.ts";
import type { IFakePlatformState } from "./IFakePlatformState.ts";

/**
 * Input of `assertCallerPermission`.
 */
export interface ICheckCallerPermissionArgs {
  /** The shared state. */
  readonly state: IFakePlatformState;
  /** Who calls. */
  readonly caller: IFakeCaller;
  /** A permission of the SpiceDB `tenant`, e.g. `platform_write_relationships`. */
  readonly permission: string;
}
