import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { UpdateServiceAccountRowInput } from "../interfaces/UpdateServiceAccountRowInput.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Changes a service account of the transaction's tenant, sets `updatedAt`
 * and returns it as stored.
 */
export async function updateServiceAccountRow(
  transaction: TenantTransaction,
  input: UpdateServiceAccountRowInput,
): Promise<IResult<ServiceAccount, IRequestError>> {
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
