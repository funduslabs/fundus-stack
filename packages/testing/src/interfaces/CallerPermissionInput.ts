import type { FakeCaller } from "./FakeCaller.ts";
import type { FakePlatformState } from "./FakePlatformState.ts";

/**
 * Input of `assertCallerPermission`.
 */
export interface CallerPermissionInput {
  /** The shared state. */
  readonly state: FakePlatformState;
  /** Who calls. */
  readonly caller: FakeCaller;
  /** A permission of the SpiceDB `tenant`, e.g. `platform_write_relationships`. */
  readonly permission: string;
}
