import type { FakePlatformState } from "./FakePlatformState.ts";

/**
 * A resource type as one organisation asks about it.
 */
export interface ResourceTypeInput {
  /** The fake platform's state. */
  readonly state: FakePlatformState;
  /** The tenant of the caller's token. */
  readonly tenantId: string;
  /** The type of the resource, e.g. `notes/notebook`. */
  readonly resourceType: string;
}
