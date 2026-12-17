import type { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * A delegation to insert; the tenant comes from the transaction.
 */
export type NewDelegation = Omit<typeof identityDelegation.$inferInsert, "tenantId">;
