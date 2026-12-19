import type { InferSelectModel } from "drizzle-orm";
import type { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * A customer service of a tenant, as stored.
 */
export interface ICustomerService extends InferSelectModel<typeof registryCustomerService> {}
