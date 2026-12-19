import type { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * A sign-in to insert; the tenant comes from the transaction.
 */
export type INewSignIn = Omit<typeof identitySignIn.$inferInsert, "tenantId">;
