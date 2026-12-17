import type { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * An authorization code to insert; the tenant comes from the transaction.
 */
export type NewAuthorizationCode = Omit<typeof oauthAuthorizationCode.$inferInsert, "tenantId">;
