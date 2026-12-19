import type { directoryServiceAccount } from "../tables/directoryServiceAccount.ts";

/**
 * A service account of a tenant, as stored.
 */
export type IServiceAccount = typeof directoryServiceAccount.$inferSelect;
