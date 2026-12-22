import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import type { ISecretBindingId } from "../interfaces/ISecretBindingId.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { bindingFolderJoin } from "./bindingFolderJoin.ts";
import { bindingSecretJoin } from "./bindingSecretJoin.ts";
import { secretBindingColumns } from "./secretBindingColumns.ts";

/**
 * Reads a binding of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the binding.
 * @returns The binding, or `undefined` when the tenant has none with that id.
 */
export async function findSecretBindingById(
  transaction: ITenantTransaction,
  input: ISecretBindingId,
): Promise<ISecretBinding | undefined> {
  const [binding] = await transaction.database
    .select(secretBindingColumns())
    .from(secretsBinding)
    .innerJoin(secretsFolder, bindingFolderJoin())
    .innerJoin(secretsSecret, bindingSecretJoin())
    .where(and(eq(secretsBinding.tenantId, transaction.tenantId), eq(secretsBinding.id, input.bindingId)))
    .limit(1);
  return binding;
}
