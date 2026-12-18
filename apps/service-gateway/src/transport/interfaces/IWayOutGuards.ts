import type { ProtectedAddressGuard } from "@fundusstack/server";

/** The address guards of the way out (`useWayOutGuards`). */
export interface IWayOutGuards {
  /** The guard of `gateway.wayOut`, of every connection to a server of a tenant. */
  readonly standard: ProtectedAddressGuard;
  /**
   * The same guard with all private networks blocked, for a call whose
   * service asks for it (`refusePrivateNetworks` of `createWayOutFetch`),
   * such as one to a URL that someone without an account entered.
   */
  readonly refusingPrivate: ProtectedAddressGuard;
}
