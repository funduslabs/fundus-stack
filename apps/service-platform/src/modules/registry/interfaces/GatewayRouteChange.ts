import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";

/**
 * The outcome of a change of a gateway route inside its transaction.
 */
export type GatewayRouteChange =
  | { readonly kind: "not_found" }
  | { readonly kind: "done"; readonly gatewayRoute: GatewayRoute };
