import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Finds an authenticator app of a user or operator that is still pending.
 *
 * @param transaction - The transaction of the tenant or operator partition to look in.
 * @param input - The user or operator whose pending app is read.
 * @returns The pending app, or `undefined` when there is none.
 */
export async function findPendingMfaFactor(
  transaction: ITenantTransaction,
  input: ISubjectId,
): Promise<IMfaFactor | undefined> {
  const [factor] = await transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
        eq(identityMfaFactor.status, "pending"),
      ),
    )
    .limit(1);
  return factor;
}
