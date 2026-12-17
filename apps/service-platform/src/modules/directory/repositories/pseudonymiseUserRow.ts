import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { deletedAddressOf } from "../../../shared/deletedAddressOf.ts";
import type { UserIdInput } from "../../../interfaces/UserIdInput.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Pseudonymises a user of the transaction's tenant (GDPR erasure): the
 * row stays for what refers to it, but address, name, `externalId`,
 * language and sign-in time are replaced or cleared, the user is
 * deactivated and `deletedAt` is set. The address becomes
 * `<id>@deleted.invalid`, so the old one is free again.
 */
export async function pseudonymiseUserRow(transaction: TenantTransaction, input: UserIdInput): Promise<void> {
  const now = new Date();
  await transaction.database
    .update(directoryUser)
    .set({
      email: deletedAddressOf(input.userId),
      displayName: "Deleted user",
      locale: null,
      status: "deactivated",
      breakGlass: false,
      externalId: null,
      managedBy: null,
      mfaEnabled: false,
      lastSignInAt: null,
      deletedAt: now,
      updatedAt: now,
    })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
