import type { InferSelectModel } from "drizzle-orm";
import type { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * A customer module of a tenant, as stored.
 */
export interface ICustomerModule extends InferSelectModel<typeof registryCustomerModule> {}
