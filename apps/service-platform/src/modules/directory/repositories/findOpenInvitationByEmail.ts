import { and, eq, gt } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEmail } from "../../../interfaces/IEmail.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds a pending invitation of an address that has not expired.
 */
export async function findOpenInvitationByEmail(
  transaction: ITenantTransaction,
  input: IEmail,
): Promise<IInvitation | undefined> {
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
