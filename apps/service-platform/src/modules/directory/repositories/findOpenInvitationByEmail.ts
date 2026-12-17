import { and, eq, gt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EmailInput } from "../../../interfaces/EmailInput.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds a pending invitation of an address that has not expired.
 */
export async function findOpenInvitationByEmail(
  transaction: TenantTransaction,
  input: EmailInput,
): Promise<Invitation | undefined> {
  const [invitation] = await transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.email, input.email),
        eq(directoryInvitation.status, "pending"),
        gt(directoryInvitation.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return invitation;
}
