import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretId } from "../interfaces/ISecretId.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { secretColumns } from "./secretColumns.ts";
import { secretFolderJoin } from "./secretFolderJoin.ts";

/**
 * Reads a secret of the transaction's tenant, without its value.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the secret.
 * @returns The secret, or `undefined` when the tenant has none with that id.
 */
export async function findSecretById(
  transaction: ITenantTransaction,
  input: ISecretId,
): Promise<ISecret | undefined> {
  const [secret] = await transaction.database
    .select(secretColumns())
    .from(secretsSecret)
    .innerJoin(secretsFolder, secretFolderJoin())
    .where(and(eq(secretsSecret.tenantId, transaction.tenantId), eq(secretsSecret.id, input.secretId)))
    .limit(1);
  return secret;
}
