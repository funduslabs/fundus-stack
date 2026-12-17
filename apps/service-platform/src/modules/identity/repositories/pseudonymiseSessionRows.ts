import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { deletedAddressOf } from "../../../shared/deletedAddressOf.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Removes address, user agent and IP address from every session of a
 * deleted user. The rows stay until they expire, so that their revocation
 * is still announced and grants still name them.
 */
export async function pseudonymiseSessionRows(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<void> {
  await transaction.database
    .update(identitySession)
    .set({ email: deletedAddressOf(input.subjectId), userAgent: null, ipAddress: null })
    .where(
      and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.subjectId, input.subjectId)),
    );
}
