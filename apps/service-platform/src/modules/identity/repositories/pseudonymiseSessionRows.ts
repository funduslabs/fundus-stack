import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { deletedAddressOf } from "../../../services/deletedAddressOf.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Removes address, user agent and IP address from every session of a
 * deleted user. The rows stay until they expire, so that their revocation
 * is still announced and grants still name them.
 *
 * @param transaction - The transaction of the tenant the user belonged to.
 * @param input - The deleted user, whose id also derives the placeholder address.
 */
export async function pseudonymiseSessionRows(
  transaction: ITenantTransaction,
  input: ISubjectId,
): Promise<void> {
  await transaction.database
    .update(identitySession)
    .set({ email: deletedAddressOf(input.subjectId), userAgent: null, ipAddress: null })
    .where(
      and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.subjectId, input.subjectId)),
    );
}
