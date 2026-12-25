import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { deletedAddressOf } from "../../../services/deletedAddressOf.ts";
import type { IUserId } from "../../../interfaces/IUserId.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Pseudonymises a user of the transaction's tenant (GDPR erasure): the
 * row stays for what refers to it, but address, name, `externalId`,
 * language, choice of a tour and sign-in time are replaced or cleared, the user is
 * deactivated and `deletedAt` is set. The address becomes
 * `<id>@deleted.invalid`, so the old one is free again.
 *
 * @param transaction - The transaction of the user's tenant.
 * @param input - The id of the user to pseudonymise.
 */
export async function pseudonymiseUserRow(transaction: ITenantTransaction, input: IUserId): Promise<void> {
  const now = new Date();
  await transaction.database
    .update(directoryUser)
    .set({
      email: deletedAddressOf(input.userId),
      displayName: "Deleted user",
      locale: null,
      tourChoice: null,
      status: "deactivated",
      isBreakGlass: false,
      externalId: null,
      managedBy: null,
      isMfaEnabled: false,
      lastSignInAt: null,
      deletedAt: now,
      updatedAt: now,
    })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
