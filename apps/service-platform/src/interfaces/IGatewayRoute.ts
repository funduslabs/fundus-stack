import type { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * A gateway route of a tenant, as stored.
 */
export type IGatewayRoute = typeof registryGatewayRoute.$inferSelect;
