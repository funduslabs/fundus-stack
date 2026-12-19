import type { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * A customer service of a tenant, as stored.
 */
export type ICustomerService = typeof registryCustomerService.$inferSelect;
