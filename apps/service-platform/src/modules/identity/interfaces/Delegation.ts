import type { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * A delegation as stored.
 */
export type Delegation = typeof identityDelegation.$inferSelect;
