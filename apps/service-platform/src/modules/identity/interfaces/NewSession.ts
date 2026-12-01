import type { identitySession } from "../tables/identitySession.ts";

/**
 * A session to insert; the tenant comes from the transaction.
 */
export type NewSession = Omit<typeof identitySession.$inferInsert, "tenantId">;
