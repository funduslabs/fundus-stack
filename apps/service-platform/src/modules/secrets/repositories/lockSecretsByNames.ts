import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { secretColumns } from "./secretColumns.ts";
import { secretFolderJoin } from "./secretFolderJoin.ts";

/**
 * Finds the secrets with these names in a folder and locks them until the
 * transaction ends.
 *
 * @param transaction - The transaction that holds the locks.
 * @param folderId - The folder.
 * @param names - The names.
 * @returns The secrets that exist, by name.
 */
export async function lockSecretsByNames(
  transaction: ITenantTransaction,
  folderId: string,
  names: readonly string[],
): Promise<ReadonlyMap<string, ISecret>> {
  const isAsked = and(
    eq(secretsSecret.tenantId, transaction.tenantId),
    eq(secretsSecret.folderId, folderId),
    inArray(secretsSecret.name, [...names]),
  );
  // In the order of the ids, so two imports into one folder never wait for each other.
  await transaction.database
    .select({ id: secretsSecret.id })
    .from(secretsSecret)
    .where(isAsked)
    .orderBy(secretsSecret.id)
    .for("update");
  const secrets = await transaction.database
    .select(secretColumns())
    .from(secretsSecret)
    .innerJoin(secretsFolder, secretFolderJoin())
    .where(isAsked);
  return new Map(secrets.map((secret) => [secret.name, secret]));
}
