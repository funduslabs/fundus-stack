import { and, eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateSecretRowArgs } from "../interfaces/IUpdateSecretRowArgs.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Changes a secret of the transaction's tenant; a new value raises its
 * version and replaces the old one, which is kept nowhere.
 *
 * @param transaction - The transaction whose tenant the secret belongs to.
 * @param input - The id of the secret and the changes.
 */
export async function updateSecretRow(
  transaction: ITenantTransaction,
  input: IUpdateSecretRowArgs,
): Promise<void> {
  const hasNewValue = input.changes.value !== undefined;
  await transaction.database
    .update(secretsSecret)
    .set({
      ...input.changes,
      ...input.editor,
      ...(hasNewValue ? { version: sql`${secretsSecret.version} + 1` } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(secretsSecret.tenantId, transaction.tenantId), eq(secretsSecret.id, input.secretId)));
}
