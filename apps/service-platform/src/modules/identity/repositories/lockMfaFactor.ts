import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ILockMfaFactorArgs } from "../interfaces/ILockMfaFactorArgs.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Finds an authenticator app of a user or operator and locks it until the
 * transaction ends; an app of someone else is not found.
 */
export async function lockMfaFactor(
  transaction: ITenantTransaction,
  input: ILockMfaFactorArgs,
): Promise<IMfaFactor | undefined> {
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
