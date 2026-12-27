import { and, eq } from "drizzle-orm";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { IUpdateSecretSourceRowArgs } from "../interfaces/IUpdateSecretSourceRowArgs.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * Changes a source of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant the source belongs to.
 * @param input - The id of the source and the changes.
 * @returns The source as stored.
 */
export async function updateSecretSourceRow(
  transaction: ITenantTransaction,
  input: IUpdateSecretSourceRowArgs,
): Promise<IResult<ISecretSource, IRequestError>> {
  const [source] = await transaction.database
    .update(secretsSource)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(secretsSource.tenantId, transaction.tenantId), eq(secretsSource.id, input.sourceId)))
    .returning();
  return source === undefined ? err(internalError("The updated source was not found.")) : ok(source);
}
