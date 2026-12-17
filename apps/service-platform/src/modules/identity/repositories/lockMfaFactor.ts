import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { SubjectFactorInput } from "../interfaces/SubjectFactorInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Finds an authenticator app of a user or operator and locks it until the
 * transaction ends; an app of someone else is not found.
 */
export async function lockMfaFactor(
  transaction: TenantTransaction,
  input: SubjectFactorInput,
): Promise<MfaFactor | undefined> {
  const [factor] = await transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.id, input.factorId),
        eq(identityMfaFactor.subjectId, input.subjectId),
      ),
    )
    .limit(1)
    .for("update");
  return factor;
}
