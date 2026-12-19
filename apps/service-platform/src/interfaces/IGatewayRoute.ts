import type { InferSelectModel } from "drizzle-orm";
import type { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * A gateway route of a tenant, as stored.
 */
export interface IGatewayRoute extends InferSelectModel<typeof registryGatewayRoute> {}
