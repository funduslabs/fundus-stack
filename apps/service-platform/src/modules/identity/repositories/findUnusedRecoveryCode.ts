import { and, eq, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { FindRecoveryCodeInput } from "../interfaces/FindRecoveryCodeInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Finds the id of an unused recovery code of an active authenticator app
 * of a user or operator, and locks it until the transaction ends.
 */
export async function findUnusedRecoveryCode(
  transaction: TenantTransaction,
  input: FindRecoveryCodeInput,
): Promise<string | undefined> {
  const [code] = await transaction.database
    .select({ id: identityRecoveryCode.id })
    .from(identityRecoveryCode)
    .innerJoin(
      identityMfaFactor,
      and(
        eq(identityMfaFactor.tenantId, identityRecoveryCode.tenantId),
        eq(identityMfaFactor.id, identityRecoveryCode.factorId),
      ),
    )
    .where(
      and(
        eq(identityRecoveryCode.tenantId, transaction.tenantId),
        eq(identityRecoveryCode.subjectId, input.subjectId),
        eq(identityRecoveryCode.codeHash, input.codeHash),
        isNull(identityRecoveryCode.usedAt),
        eq(identityMfaFactor.status, "active"),
      ),
    )
    .limit(1)
    .for("update");
  return code?.id;
}
