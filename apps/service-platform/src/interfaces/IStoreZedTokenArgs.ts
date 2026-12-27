import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Input of `storeZedToken`: the ZedToken of an applied relationship write
 * and what it belongs to.
 */
export interface IStoreZedTokenArgs {
  /** The tenant of the write. */
  readonly tenantId: string;
  /** The tenant's `authz_generation` read right before the write. */
  readonly generation: number;
  /** The ZedToken SpiceDB returned. */
  readonly zedToken: string;
  /** Whether the write is a membership change (`isMembershipChange`). */
  readonly isMembershipChange: boolean;
  /** The user, team, service account or role the write was queued with. */
  readonly resource?: IObjectReference;
}
