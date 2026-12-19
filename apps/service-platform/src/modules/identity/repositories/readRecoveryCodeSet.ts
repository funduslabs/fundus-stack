import { and, count, eq, isNull, max, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFactorId } from "../interfaces/IFactorId.ts";
import type { IRecoveryCodeSet } from "../interfaces/IRecoveryCodeSet.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Counts the unused recovery codes of an authenticator app and reads when
 * they were generated; `undefined` when the app has none.
 *
 * @param transaction - The transaction of the tenant or operator partition the app belongs to.
 * @param input - The id of the app.
 * @returns The number of unused codes and their creation time, or `undefined` when there are no codes.
 */
export async function readRecoveryCodeSet(
  transaction: ITenantTransaction,
  input: IFactorId,
): Promise<IRecoveryCodeSet | undefined> {
  const [row] = await transaction.database
    .select({
      remaining: count(sql`case when ${isNull(identityRecoveryCode.usedAt)} then 1 end`),
      createdAt: max(identityRecoveryCode.createdAt),
    })
    .from(identityRecoveryCode)
    .where(
      and(
        eq(identityRecoveryCode.tenantId, transaction.tenantId),
        eq(identityRecoveryCode.factorId, input.factorId),
      ),
    );
  if (row?.createdAt === null || row?.createdAt === undefined) return undefined;
  return { factorId: input.factorId, remaining: row.remaining, createdAt: row.createdAt };
}
