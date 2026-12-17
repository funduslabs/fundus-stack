import type { GatewayRouteChanges } from "./GatewayRouteChanges.ts";

/**
 * What an update document changes on a gateway route.
 */
export interface GatewayRouteUpdatePlan {
  /** The columns to set. */
  readonly changes: GatewayRouteChanges;
  /** Names of the changed attributes, for `platform.gateway_route.updated`. */
  readonly changed: readonly string[];
}
