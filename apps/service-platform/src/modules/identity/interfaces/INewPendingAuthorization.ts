import type { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * A pending authorization to insert; the tenant comes from the transaction.
 */
export type INewPendingAuthorization = Omit<typeof oauthAuthorization.$inferInsert, "tenantId">;
