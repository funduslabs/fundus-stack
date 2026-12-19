import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFactorId } from "../interfaces/IFactorId.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Finds an authenticator app by id.
 *
 * @param transaction - The transaction of the tenant or operator partition to look in.
 * @param input - The id of the app.
 * @returns The app, or `undefined` when there is none with this id.
 */
export async function findMfaFactor(
  transaction: ITenantTransaction,
  input: IFactorId,
): Promise<IMfaFactor | undefined> {
  const [factor] = await transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    )
    .limit(1);
  return factor;
}
