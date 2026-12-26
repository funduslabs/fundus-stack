import type { IProtectedAddressGuard } from "@fundusstack/server-sdk/http";

/** The address guards of the way out (`useWayOutGuards`). */
export interface IWayOutGuards {
  /** The guard of `gateway.wayOut`, of every connection to a server of a tenant. */
  readonly standard: IProtectedAddressGuard;
  /**
   * The same guard with all private networks blocked, for a call whose
   * service asks for it (`shouldRefusePrivateNetworks` of `createWayOutFetch`),
   * such as one to a URL that someone without an account entered.
   */
  readonly refusingPrivate: IProtectedAddressGuard;
}
