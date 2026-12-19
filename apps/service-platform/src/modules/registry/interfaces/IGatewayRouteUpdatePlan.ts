import type { IGatewayRouteChanges } from "./IGatewayRouteChanges.ts";

/**
 * What an update document changes on a gateway route.
 */
export interface IGatewayRouteUpdatePlan {
  /** The columns to set. */
  readonly changes: IGatewayRouteChanges;
  /** Names of the changed attributes, for `platform.gateway_route.updated`. */
  readonly changed: readonly string[];
}
