import type { secretsBinding } from "../tables/secretsBinding.ts";

/** A binding to insert; the tenant comes from the transaction. */
export type INewSecretBinding = Omit<typeof secretsBinding.$inferInsert, "tenantId">;
