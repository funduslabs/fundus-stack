import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IUpdateServiceAccountRowArgs } from "../interfaces/IUpdateServiceAccountRowArgs.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Changes a service account of the transaction's tenant, sets `updatedAt`
 * and returns it as stored.
 *
 * @param transaction - The transaction of the account's tenant.
 * @param input - The id of the service account and the columns to change.
 * @returns The updated service account, or an internal error when it does not exist.
 */
export async function updateServiceAccountRow(
  transaction: ITenantTransaction,
  input: IUpdateServiceAccountRowArgs,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const [serviceAccount] = await transaction.database
    .update(directoryServiceAccount)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.id, input.serviceAccountId),
      ),
    )
    .returning();
  if (serviceAccount === undefined) {
    return err(internalError(`Service account ${input.serviceAccountId} was not found for the update.`));
  }
  return ok(serviceAccount);
}
