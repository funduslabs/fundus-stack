import type { InferSelectModel } from "drizzle-orm";
import type { registryProxyRoute } from "../tables/registryProxyRoute.ts";

/**
 * A proxy route of a tenant, as stored.
 */
export interface IProxyRoute extends InferSelectModel<typeof registryProxyRoute> {}
