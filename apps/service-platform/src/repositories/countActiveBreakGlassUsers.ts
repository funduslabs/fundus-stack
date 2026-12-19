import { and, count, eq, isNull, ne } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ISsoGuardArgs } from "../interfaces/ISsoGuardArgs.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Counts the active break-glass users of the transaction's tenant, who sign
 * in with an email code where single sign-on is enforced.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The user that no longer counts, if any.
 * @returns The number of active break-glass users besides it.
 */
export async function countActiveBreakGlassUsers(
  transaction: ITenantTransaction,
  input: Pick<ISsoGuardArgs, "exceptUserId">,
): Promise<number> {
  const [row] = await transaction.database
    .select({ total: count() })
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        eq(directoryUser.status, "active"),
        eq(directoryUser.isBreakGlass, true),
        isNull(directoryUser.deletedAt),
        input.exceptUserId === undefined ? undefined : ne(directoryUser.id, input.exceptUserId),
      ),
    );
  return row?.total ?? 0;
}
