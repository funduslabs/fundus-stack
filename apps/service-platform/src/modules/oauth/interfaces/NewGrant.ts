import type { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * A grant to insert; the tenant comes from the transaction.
 */
export type NewGrant = Omit<typeof oauthGrant.$inferInsert, "tenantId">;
