import type { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * An authenticator app to insert; the tenant comes from the transaction.
 */
export type INewMfaFactor = Omit<typeof identityMfaFactor.$inferInsert, "tenantId">;
