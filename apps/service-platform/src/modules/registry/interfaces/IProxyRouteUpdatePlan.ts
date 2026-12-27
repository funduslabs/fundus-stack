import type { IProxyRouteChanges } from "./IProxyRouteChanges.ts";

/**
 * What an update document changes on a proxy route.
 */
export interface IProxyRouteUpdatePlan {
  /** The columns to set. */
  readonly changes: IProxyRouteChanges;
  /** Names of the changed attributes, for `platform.proxy_route.updated`. */
  readonly changed: readonly string[];
}
