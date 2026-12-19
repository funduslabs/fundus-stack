import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";

/**
 * The cursor value of a gateway route for a sort field.
 */
export function gatewayRouteSortValueOf(gatewayRoute: IGatewayRoute, field: string): string {
  if (field === "createdAt") return gatewayRoute.createdAt.toISOString();
  return field === "target" ? gatewayRoute.target : gatewayRoute.id;
}
