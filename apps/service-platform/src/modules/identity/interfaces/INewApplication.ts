import type { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * An application to insert; the tenant comes from the transaction.
 */
export type INewApplication = Omit<typeof oauthApplication.$inferInsert, "tenantId">;
