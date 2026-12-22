import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretPlaceName } from "../interfaces/ISecretPlaceName.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { secretColumns } from "./secretColumns.ts";
import { secretFolderJoin } from "./secretFolderJoin.ts";

/**
 * Reads the secret a reference names, without its value.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The path of the folder and the name.
 * @returns The secret, or `undefined` when the tenant has none there.
 */
export async function findSecretByPlace(
  transaction: ITenantTransaction,
  input: ISecretPlaceName,
): Promise<ISecret | undefined> {
  const [secret] = await transaction.database
    .select(secretColumns())
    .from(secretsSecret)
    .innerJoin(secretsFolder, secretFolderJoin())
    .where(
      and(
        eq(secretsSecret.tenantId, transaction.tenantId),
        eq(secretsFolder.path, input.folder),
        eq(secretsSecret.name, input.name),
      ),
    )
    .limit(1);
  return secret;
}
