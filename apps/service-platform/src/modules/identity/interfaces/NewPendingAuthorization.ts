import type { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * A pending authorization to insert; the tenant comes from the transaction.
 */
export type NewPendingAuthorization = Omit<typeof oauthAuthorization.$inferInsert, "tenantId">;
