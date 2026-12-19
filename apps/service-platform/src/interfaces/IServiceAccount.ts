import type { InferSelectModel } from "drizzle-orm";
import type { directoryServiceAccount } from "../tables/directoryServiceAccount.ts";

/**
 * A service account of a tenant, as stored.
 */
export interface IServiceAccount extends InferSelectModel<typeof directoryServiceAccount> {}
