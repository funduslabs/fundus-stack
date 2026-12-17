import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { TokenHashInput } from "../interfaces/TokenHashInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds an invitation of the transaction's tenant by the hash of its token
 * and locks it until the transaction ends, so it is accepted only once.
 */
export async function findInvitationByTokenHash(
  transaction: TenantTransaction,
  input: TokenHashInput,
): Promise<Invitation | undefined> {
  const [invitation] = await transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.tokenHash, input.tokenHash),
      ),
    )
    .limit(1)
    .for("update");
  return invitation;
}
