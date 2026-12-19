import type { InferSelectModel } from "drizzle-orm";
import type { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * A delegation as stored.
 */
export interface IDelegation extends InferSelectModel<typeof identityDelegation> {}
