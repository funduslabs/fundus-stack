import type { secretsSecret } from "../tables/secretsSecret.ts";

/** A secret to insert; the tenant comes from the transaction. */
export type INewSecret = Omit<typeof secretsSecret.$inferInsert, "tenantId">;
