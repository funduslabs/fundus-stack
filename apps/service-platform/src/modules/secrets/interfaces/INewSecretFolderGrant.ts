import type { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/** A right to insert; the tenant comes from the transaction. */
export type INewSecretFolderGrant = Omit<typeof secretsFolderGrant.$inferInsert, "tenantId">;
