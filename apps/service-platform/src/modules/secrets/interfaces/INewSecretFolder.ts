import type { secretsFolder } from "../tables/secretsFolder.ts";

/** A folder to insert; the tenant comes from the transaction. */
export type INewSecretFolder = Omit<typeof secretsFolder.$inferInsert, "tenantId">;
