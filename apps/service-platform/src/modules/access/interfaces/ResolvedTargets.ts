import type { ConferringTargets } from "./ConferringTargets.ts";

/**
 * The known roles or permissions of a linkage document, what they confer
 * and the tenant's `owner` role.
 */
export interface ResolvedTargets extends ConferringTargets {
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
}
