import type { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * A delegation as stored.
 */
export type IDelegation = typeof identityDelegation.$inferSelect;
