import type { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * A gateway route of a tenant, as stored.
 */
export type GatewayRoute = typeof registryGatewayRoute.$inferSelect;
