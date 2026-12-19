import type { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * A customer module of a tenant, as stored.
 */
export type ICustomerModule = typeof registryCustomerModule.$inferSelect;
