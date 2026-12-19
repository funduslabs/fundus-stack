import { and, eq, inArray, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUserIds } from "../../../interfaces/IUserIds.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Of the given ids, those of existing users of the transaction's tenant,
 * active or not; deleted (pseudonymised) users are left out.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The user ids to check.
 * @returns The ids that exist, in no particular order.
 */
export async function findUserIds(transaction: ITenantTransaction, input: IUserIds): Promise<string[]> {
  if (input.userIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryUser.id })
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        inArray(directoryUser.id, [...input.userIds]),
        isNull(directoryUser.deletedAt),
      ),
    );
  return rows.map((row) => row.id);
}
