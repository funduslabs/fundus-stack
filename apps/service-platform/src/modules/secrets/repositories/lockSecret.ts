import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretId } from "../interfaces/ISecretId.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { findSecretById } from "./findSecretById.ts";

/**
 * Finds a secret of the transaction's tenant and locks it until the
 * transaction ends, so a change compares and writes the same version.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The id of the secret.
 * @returns The locked secret without its value, or `undefined` when the tenant has none with that id.
 */
export async function lockSecret(
  transaction: ITenantTransaction,
  input: ISecretId,
): Promise<ISecret | undefined> {
  await transaction.database
    .select({ id: secretsSecret.id })
    .from(secretsSecret)
    .where(and(eq(secretsSecret.tenantId, transaction.tenantId), eq(secretsSecret.id, input.secretId)))
    .for("update");
  return findSecretById(transaction, input);
}
