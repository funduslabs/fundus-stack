import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { bindingFolderJoin } from "./bindingFolderJoin.ts";
import { bindingSecretJoin } from "./bindingSecretJoin.ts";
import { secretBindingColumns } from "./secretBindingColumns.ts";

/**
 * Reads every binding of a service account in the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is read.
 * @param consumer - The service account.
 * @returns Its bindings.
 */
export async function listBindingsOfConsumer(
  transaction: ITenantTransaction,
  consumer: string,
): Promise<ISecretBinding[]> {
  return transaction.database
    .select(secretBindingColumns())
    .from(secretsBinding)
    .innerJoin(secretsFolder, bindingFolderJoin())
    .innerJoin(secretsSecret, bindingSecretJoin())
    .where(and(eq(secretsBinding.tenantId, transaction.tenantId), eq(secretsBinding.consumer, consumer)));
}
