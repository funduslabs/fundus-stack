import type { secretsSource } from "../tables/secretsSource.ts";

/** A source to insert; the tenant comes from the transaction. */
export type INewSecretSource = Omit<typeof secretsSource.$inferInsert, "tenantId">;
