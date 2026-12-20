import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Makes another user the owner of every service account a user owns,
 * whatever their status.
 *
 * @param transaction - The tenant's transaction.
 * @param input - The owner so far and the new owner.
 * @returns The ids of the service accounts that changed owner.
 */
export async function transferServiceAccountsOfOwner(
  transaction: ITenantTransaction,
  input: { readonly fromOwnerId: string; readonly toOwnerId: string },
): Promise<string[]> {
  const transferred = await transaction.database
    .update(directoryServiceAccount)
    .set({ ownerId: input.toOwnerId, updatedAt: new Date() })
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.ownerId, input.fromOwnerId),
      ),
    )
    .returning({ id: directoryServiceAccount.id });
  return transferred.map(({ id }) => id);
}
