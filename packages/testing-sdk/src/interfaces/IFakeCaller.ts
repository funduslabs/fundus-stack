import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Who calls the fake platform's API, from a verified bearer JWT (policy
 * § 9.7): the product with its JWT for itself (`aud: platform`), or a
 * principal whose JWT the product exchanged (`aud: platform`, `act` the
 * product). What the caller may do, SpiceDB
 * decides for its `sub` (`assertCallerPermission`).
 */
export interface IFakeCaller {
  /** The tenant of the token. */
  readonly tenantId: string;
  /** The principal of an exchanged JWT. */
  readonly subject?: ISubjectReference;
}
