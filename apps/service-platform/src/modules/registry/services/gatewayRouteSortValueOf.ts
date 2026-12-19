import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";

/**
 * The cursor value of a gateway route for a sort field.
 *
 * @param gatewayRoute - The gateway route on the page.
 * @param field - The sort field: `createdAt`, `target`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function gatewayRouteSortValueOf(gatewayRoute: IGatewayRoute, field: string): string {
  if (field === "createdAt") return gatewayRoute.createdAt.toISOString();
  return field === "target" ? gatewayRoute.target : gatewayRoute.id;
}
